# Account verification and referrals

How registration, email and phone verification, referral codes, free contact credits and invite
links fit together, and everything that has to be configured outside this repository before the
system can go live.

## Overview

1. **Registration.** Someone signs up in the app with first name, last name, email, an
   international phone number, a password, an optional referral code, and agrees to the Terms of
   Service and Privacy Policy. Google sign-in asks for the same details afterwards
   (`mobile/src/app/complete-profile.tsx`).
2. **Verification.** Supabase Auth confirms the email address. The phone number is confirmed with
   a 6-digit SMS code (Edge Function `phone-verification` plus `public.verify_phone_code`). Both are
   stored server-side in `public.user_verifications`, which users can read but not write. A
   verified phone number belongs to one account only (partial unique index).
3. **Gates.** Accepting a task (unlocking the client's contact details) needs a fully verified
   account; the database refuses it otherwise (`unlock_contact` raises `verification_required`).
   Posting a task is gated in the app only, because tasks aren't stored on the server yet. The app
   shows the "Verify your account" prompt (`mobile/src/components/VerifyPrompt.tsx`).
4. **Referrals.** Every account gets a code such as `PTR829` and an invite link
   `https://www.ondemanders.com/invite/PTR829`. When someone signs up with a code and verifies
   both email and phone, the inviter receives one free contact credit and a notification.
5. **Credits.** A credit replaces the contact fee of one task whose fee is at most
   `referral_credit_max_contact_fee_cents`. It is consumed in the same transaction that unlocks
   the contact. Credits have no cash value and can't be transferred.

### Rules enforced by the database

| Rule | Where |
| --- | --- |
| At most 2 credits earned per calendar month (Europe/Amsterdam) | `private.grant_referral_reward` |
| At most 2 credits used per calendar month | `public.unlock_contact` |
| Only new accounts: a code can be attached at sign-up, or within `referral_attach_window_hours` of creating the account and before the phone is verified | `private.attach_referral` |
| No self-referral, one referral per invitee, one reward per referral | check constraint, unique indexes |
| A phone number earns a reward only once, even after the account is deleted | `private.referred_phones` (hashed) |
| The inviter must be verified too; until then the referral waits | `private.process_referral` |
| Suspicious referrals go to review: same device as an earlier invitee of the same inviter, or more than `referral_review_threshold_per_day` rewards in a day | `private.process_referral` |
| OTP limits: 60 s resend cooldown, 5 attempts, 10 min expiry, 5 codes per user per hour, 10 per number per day, 20 per IP per hour | `public.request_phone_otp`, `public.verify_phone_code` |

A referral that arrives after the inviter has reached the monthly limit is marked
`limit_reached` and doesn't carry over to the next month.

## Database

Migrations live in `supabase/migrations/` and have been applied to the project
`qoauycpkjvguxeyujshm`:

| Migration | Contents |
| --- | --- |
| `20261207120000_account_verification.sql` | `private` schema, `app_settings`, `user_verifications`, phone OTPs |
| `20261207120100_notifications.sql` | server-side notifications (welcome, invite, referral reward) |
| `20261207120200_referrals.sql` | referral codes, referrals, rewards, triggers, dashboard, backfill |
| `20261207120300_contact_unlocks.sql` | task contact fees, contact unlocks, pending fee charges |
| `20261207120400_private_table_policies.sql` | deny-all policies on the private tables |

Every table has row level security. Users can read only their own rows and can't write any of
these tables directly. All changes go through `SECURITY DEFINER` functions with a fixed
`search_path`, or through the Edge Function with the service role. Internal tables and helpers live
in the `private` schema, which isn't exposed through the API.

### Settings

`public.app_settings` has one row. Change values with SQL as the `postgres` role (SQL editor):

```sql
update public.app_settings set
  referral_monthly_earn_limit = 2,
  referral_monthly_use_limit = 2,
  referral_credit_max_contact_fee_cents = 500,   -- credits cover fees up to € 5,00
  referral_credit_expiry_days = null,            -- e.g. 90; null means credits don't expire
  referral_attach_window_hours = 24,
  referral_review_threshold_per_day = 5,
  sms_test_mode = false;                         -- see "SMS" below
```

Other columns: `timezone` (month boundaries, `Europe/Amsterdam`), `otp_ttl_seconds`,
`otp_max_attempts`, `otp_resend_cooldown_seconds`, `otp_max_per_user_per_hour`,
`otp_max_per_phone_per_day`, `otp_max_per_ip_per_hour`. `contact_fee_cents` is not used: each task
has its own fee in `public.task_contact_fees`.

### Contact fees

`public.task_contact_fees` holds the fee for each task ID. The app's tasks are still local test
data, so the 14 test tasks are seeded there. Once tasks live in the database, replace this table
with a fee column on the tasks table and update `get_contact_options` and `unlock_contact`.

Paying the fee is not implemented. Accepting a task without a credit creates a row in
`public.contact_fee_charges` with status `pending`. A payment provider (e.g. Stripe or Mollie) has
to collect it and set the status to `paid` or `failed`.

### Referral review

Referrals with status `review` wait for a decision. Approving runs the normal reward rules
(including the monthly limit); rejecting is final:

```sql
select id, referrer_id, referred_user_id, status_reason, created_at
from public.referrals where status = 'review';

select public.review_referral('<referral id>', true);   -- approve
select public.review_referral('<referral id>', false);  -- reject
```

`review_referral` can only be called with the service role or as `postgres`.

## SMS

The Edge Function `supabase/functions/phone-verification` is deployed with JWT verification off; it
checks the user's access token itself.

While `app_settings.sms_test_mode` is `true`, no SMS is sent and the code is returned to the app,
which shows it on the verify screen. **Turn test mode off before launch.**

To send real SMS:

1. Create a Twilio account and either buy a phone number or create a Messaging Service. For the
   Netherlands an alphanumeric sender ID is possible through a Messaging Service.
2. In Supabase, open Edge Functions, then Secrets, and add:
   - `TWILIO_ACCOUNT_SID`
   - `TWILIO_AUTH_TOKEN`
   - `TWILIO_FROM_NUMBER` (E.164, e.g. `+3197010000000`) **or** `TWILIO_MESSAGING_SERVICE_SID`
   - `OTP_IP_HASH_SALT`: any long random string. IP addresses are stored only as a salted hash.
3. Run `update public.app_settings set sms_test_mode = false;`.
4. Request a code in the app with your own number and check it arrives.

Without the Twilio secrets and with test mode off, the function answers `sms_not_configured` and
the app shows "Text messages can't be sent right now". If Twilio rejects a message, the code is
invalidated; the attempt still counts towards the cooldown and hourly limits.

To redeploy after changes: `supabase functions deploy phone-verification --no-verify-jwt`.

## Supabase Auth

- **Redirect URLs** (Authentication, URL Configuration): keep `ondemanders://auth/callback` (the
  app) and add the web origin used for development if needed.
- **Email templates:** the confirmation email links back to the app through the redirect URL above.
  Customise the text under Authentication, then Emails.
- **Google provider:** enable Google under Authentication, then Providers, with a web OAuth client
  ID and secret from Google Cloud. After the first Google sign-in the app asks for the last name,
  phone number and terms acceptance.
- **Leaked password protection** (Authentication, then Passwords) is off. Turning it on is
  recommended; the security advisor reports it.

## Invite links and app links

Invite links are `https://www.ondemanders.com/invite/<CODE>`. The Next.js site in this repository
serves:

| Path | Purpose |
| --- | --- |
| `/invite/[code]` | Landing page: the code, a copy button, Google Play (with install referrer), App Store, and a link that opens the app |
| `/.well-known/assetlinks.json` | Android App Links verification |
| `/.well-known/apple-app-site-association` | iOS Universal Links |
| `/terms`, `/privacy-policy` | English Terms of Service and Privacy Policy linked from sign-up |

**The site has to be deployed to `www.ondemanders.com` for any of this to work.** At the moment
`www.ondemanders.com` serves a different Vercel project and `ondemanders.com` redirects (308) to
`www`. App Links and Universal Links can't follow redirects, so only `www.ondemanders.com` is
registered in the app; keep the apex redirect pointing to `www`.

### Environment variables for the website

| Variable | Value |
| --- | --- |
| `ANDROID_CERT_SHA256` | Comma-separated SHA-256 fingerprints of the app signing certificates. Use the **App signing key certificate** from Play Console (Test and release, App integrity) and, if you also distribute APKs yourself, the upload or release key. Without it, the fingerprint of the debug keystore used for the current test APK is served. |
| `APPLE_TEAM_ID` | The Apple Developer team ID. Without it the AASA file contains `TEAMID_PLACEHOLDER` and Universal Links won't work. |
| `NEXT_PUBLIC_APP_STORE_URL` | The App Store listing, once it exists. |

Check the result with Google's tester:
`https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://www.ondemanders.com&relation=delegate_permission/common.handle_all_urls`.
On a device, `adb shell pm get-app-links com.ondemanders.app` should show `verified` for
`www.ondemanders.com` after installing the app.

### How the code reaches the app

- **App installed:** the link opens `mobile/src/app/invite/[code].tsx` (cold start or while
  running). Without an account the code is saved and the sign-up form is filled in. A signed-in
  account asks the server; an existing account sees "Welcome back!" and "Invites are for new
  accounts. You already have an OnDemanders account, so no referral reward applies."
- **App not installed (Android):** the landing page links to Google Play with
  `&referrer=referral_code%3DCODE`. On first launch the app reads the Play Install Referrer
  (`expo-application`) and fills in the code.
- **App not installed (iOS):** there is no install referrer on iOS, so the landing page shows the
  code with a copy button and the sign-up form has a code field.
- The code field is always editable, and a code typed before Google sign-in is remembered.

### Play Console and App Store

- Publish the app as `com.ondemanders.app` and add the Play App Signing SHA-256 to
  `ANDROID_CERT_SHA256` (see above).
- iOS: the app declares `applinks:www.ondemanders.com` (`mobile/app.json`). Enable Associated
  Domains for the App ID in the Apple Developer portal and set `APPLE_TEAM_ID`.
- After changing `mobile/app.json`, run `npx expo prebuild` (or an EAS build) so the native
  projects pick up the intent filter and entitlements.

## Testing

- **Database rules:** `supabase/tests/referral_system.sql` runs every rule inside a transaction
  and rolls back. Run it as `postgres` (SQL editor or `psql`); it ends with
  `ALL REFERRAL TESTS PASSED`.
- **API with real sessions:** run `supabase/tests/api_fixtures.sql` as `postgres`, then
  `SUPABASE_URL=... SUPABASE_PUBLISHABLE_KEY=... supabase/tests/api_test.sh` (test mode must be on),
  then `supabase/tests/api_cleanup.sql`. It covers the Edge Function, RLS through the REST API,
  and concurrent verification and unlock requests.
- **App unit tests:** `cd mobile && npm test` (referral code and link parsing).
- Test accounts use `@ondemanders.test` addresses; `api_cleanup.sql` removes all of them.

## Known limitations

- Real SMS delivery, the Play install referrer, App Links verification and Universal Links have not
  been tested on devices; they need the Twilio secrets, a Play Store listing and the website
  deployed to `www.ondemanders.com`.
- Contact fees are recorded as pending charges; there is no payment provider yet.
- Posting tasks is gated in the app only, until tasks are stored in Supabase.
- The device ID used for fraud checks (Android ID / iOS identifierForVendor) is a signal for
  review, not proof; a determined person can still create several accounts with several phone
  numbers.
