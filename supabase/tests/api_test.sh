#!/usr/bin/env bash
# End-to-end API tests with real user sessions: the phone-verification Edge Function (test mode),
# the RPCs, RLS through the REST API and concurrent requests.
#
# 1. Run supabase/tests/api_fixtures.sql as postgres (creates the api-*@ondemanders.test users).
# 2. SUPABASE_URL=... SUPABASE_PUBLISHABLE_KEY=... supabase/tests/api_test.sh
#    (both values are in mobile/.env as EXPO_PUBLIC_SUPABASE_URL / _PUBLISHABLE_KEY)
# 3. Run supabase/tests/api_cleanup.sql as postgres.
#
# Needs app_settings.sms_test_mode = true. The fixtures are single-use: run cleanup and fixtures
# again before re-running.
set -uo pipefail

: "${SUPABASE_URL:?}" "${SUPABASE_PUBLISHABLE_KEY:?}"
KEY=$SUPABASE_PUBLISHABLE_KEY
PHONE=${TEST_PHONE:-+31612349002}
failures=0

pass() { echo "PASS  $1"; }
fail() { echo "FAIL  $1: $2"; failures=$((failures + 1)); }
check() { # name, expected substring, actual (JSON spacing is ignored)
  if [[ "${3//[[:space:]]/}" == *"${2//[[:space:]]/}"* ]]; then pass "$1"; else fail "$1" "expected '$2' in '$3'"; fi
}

login() {
  curl -s "$SUPABASE_URL/auth/v1/token?grant_type=password" -H "apikey: $KEY" \
    -H 'Content-Type: application/json' -d "{\"email\":\"$1\",\"password\":\"Test-password-123\"}" |
    python3 -c 'import json,sys; print(json.load(sys.stdin)["access_token"])'
}
rpc() { # token, function, json body
  curl -s "$SUPABASE_URL/rest/v1/rpc/$2" -H "apikey: $KEY" -H "Authorization: Bearer $1" \
    -H 'Content-Type: application/json' -d "$3"
}
send_code() { # token, phone -> "status body"
  curl -s -o /tmp/otp-body.json -w '%{http_code}' "$SUPABASE_URL/functions/v1/phone-verification" \
    -H "apikey: $KEY" -H "Authorization: Bearer $1" -H 'Content-Type: application/json' \
    -d "{\"phone\":\"$2\"}"
  echo " $(cat /tmp/otp-body.json)"
}

INVITER=$(login api-inviter@ondemanders.test) || exit 1
INVITEE=$(login api-invitee@ondemanders.test) || exit 1
OTHER=$(login api-other@ondemanders.test) || exit 1
pass "signed in the three fixture users"

check "anonymous users cannot call the Edge Function" "401" \
  "$(curl -s -o /dev/null -w '%{http_code}' "$SUPABASE_URL/functions/v1/phone-verification" -H "apikey: $KEY" -d '{}')"
check "invalid phone number refused" "400 {\"error\":\"invalid_phone\"" "$(send_code "$INVITEE" '+3112')"

out=$(send_code "$INVITEE" "${PHONE/+31/+31 }")
check "code sent in test mode (number normalised)" "\"phone\":\"$PHONE\"" "$out"
check "test mode returns the code" '"test_mode":true' "$out"
CODE=$(python3 -c 'import json; print(json.load(open("/tmp/otp-body.json"))["test_code"])')

check "resend cooldown" '429 {"error":"resend_cooldown"' "$(send_code "$INVITEE" "$PHONE")"
check "number the inviter already verified is refused" '409 {"error":"phone_in_use"' \
  "$(send_code "$OTHER" '+31612349001')"

WRONG=$([[ $CODE == 000000 ]] && echo 111111 || echo 000000)
check "wrong code refused" '"error" : "invalid_code"' "$(rpc "$INVITEE" verify_phone_code "{\"p_code\":\"$WRONG\"}")"

check "partially verified user cannot unlock" 'verification_required' \
  "$(rpc "$INVITEE" unlock_contact '{"p_task_id":"warffum-lawn","p_use_credit":false}')"

# Five parallel submissions of the right code: one verifies, the referral is rewarded once.
for i in 1 2 3 4 5; do
  rpc "$INVITEE" verify_phone_code "{\"p_code\":\"$CODE\"}" > "/tmp/verify-$i.json" &
done
wait
ok=$(grep -l '"ok" *: *true' /tmp/verify-*.json | wc -l)
check "exactly one of five parallel verifications succeeds" "1" "$ok"

status=$(rpc "$INVITEE" get_verification_status '{}')
check "invitee fully verified" '"fully_verified": true' "$status"

dash=$(rpc "$INVITER" get_referral_dashboard '{}')
check "inviter earned exactly one credit" '"available_credits": 1' "$dash"
check "progress counts this month" '"earned_this_month": 1' "$dash"

notes=$(curl -s "$SUPABASE_URL/rest/v1/notifications?select=kind,title&order=created_at" \
  -H "apikey: $KEY" -H "Authorization: Bearer $INVITER")
check "reward notification delivered" "You've earned a free contact credit!" "$notes"

check "other users' rewards are invisible" "[]" \
  "$(curl -s "$SUPABASE_URL/rest/v1/referral_rewards?select=id" -H "apikey: $KEY" -H "Authorization: Bearer $OTHER")"
check "rewards cannot be inserted directly" "42501" \
  "$(curl -s "$SUPABASE_URL/rest/v1/referral_rewards" -H "apikey: $KEY" -H "Authorization: Bearer $OTHER" \
    -H 'Content-Type: application/json' -d '{"user_id":"00000000-0000-0000-0000-000000000000"}')"
check "verification cannot be faked" "42501" \
  "$(curl -s -X PATCH "$SUPABASE_URL/rest/v1/user_verifications?user_id=not.is.null" -H "apikey: $KEY" \
    -H "Authorization: Bearer $OTHER" -H 'Content-Type: application/json' -d '{"phone_verified_at":"2026-01-01T00:00:00Z"}')"
check "codes cannot be generated directly" "42501" \
  "$(rpc "$OTHER" request_phone_otp '{"p_user":"00000000-0000-0000-0000-000000000000","p_phone":"+31612349003","p_ip_hash":null}')"
OTHER_CODE=$(curl -s "$SUPABASE_URL/rest/v1/referral_codes?select=referral_code" -H "apikey: $KEY" \
  -H "Authorization: Bearer $OTHER" | python3 -c 'import json,sys; print(json.load(sys.stdin)[0]["referral_code"])')
check "existing account opening an invite gets no referral" "existing_account" \
  "$(rpc "$INVITER" attach_referral_code "{\"p_code\":\"$OTHER_CODE\"}")"
check "self-referral refused" "self_referral" "$(rpc "$OTHER" attach_referral_code "{\"p_code\":\"$OTHER_CODE\"}")"
check "unknown code refused" "invalid_code" "$(rpc "$OTHER" attach_referral_code '{"p_code":"ZZZ999"}')"
check "code check for the sign-up form (anonymous)" "true" \
  "$(curl -s "$SUPABASE_URL/rest/v1/rpc/check_referral_code" -H "apikey: $KEY" -H 'Content-Type: application/json' -d "{\"p_code\":\"$OTHER_CODE\"}")"

# One credit, five parallel unlocks on different tasks: one uses the credit, the others fail and
# leave nothing behind.
i=0
for task in warffum-lawn winsum-moving middelstum-windows groningen-wardrobe utrecht-flyers; do
  i=$((i + 1))
  rpc "$INVITER" unlock_contact "{\"p_task_id\":\"$task\",\"p_use_credit\":true}" > "/tmp/unlock-$i.json" &
done
wait
used=$(grep -l '"paid_with" *: *"credit"' /tmp/unlock-*.json | wc -l)
refused=$(grep -l 'no_credit_available' /tmp/unlock-*.json | wc -l)
check "exactly one of five parallel credit unlocks succeeds" "1" "$used"
check "the other four are refused" "4" "$refused"
unlocks=$(curl -s "$SUPABASE_URL/rest/v1/contact_unlocks?select=task_id,paid_with" -H "apikey: $KEY" -H "Authorization: Bearer $INVITER")
check "only one unlock stored" "1" "$(echo "$unlocks" | python3 -c 'import json,sys; print(len(json.load(sys.stdin)))')"

paid=$(rpc "$INVITER" unlock_contact '{"p_task_id":"rotterdam-shelves","p_use_credit":false}')
check "paid unlock without credit" '"contact_fee"' "$paid"
check "pending contact fee charge" '"status":"pending"' \
  "$(curl -s "$SUPABASE_URL/rest/v1/contact_fee_charges?select=amount_cents,status" -H "apikey: $KEY" -H "Authorization: Bearer $INVITER")"

echo
if ((failures)); then echo "$failures FAILED"; exit 1; fi
echo "ALL API TESTS PASSED"
