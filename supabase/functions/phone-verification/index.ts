// Sends an SMS verification code to the signed-in user's phone number.
//
// POST { phone: string } with the user's access token. The database (public.request_phone_otp)
// applies the rate limits and stores only a hash of the code; this function sends it with Twilio.
// Checking the code happens in the database too (public.verify_phone_code), called by the app.
//
// Test mode (app_settings.sms_test_mode = true) returns the code in the response instead of
// sending an SMS. It exists for development without Twilio and must be off in production.

import { createClient } from 'npm:@supabase/supabase-js@2';
import { parsePhoneNumberFromString } from 'npm:libphonenumber-js@1/max';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const TWILIO_ACCOUNT_SID = Deno.env.get('TWILIO_ACCOUNT_SID');
const TWILIO_AUTH_TOKEN = Deno.env.get('TWILIO_AUTH_TOKEN');
const TWILIO_FROM = Deno.env.get('TWILIO_FROM_NUMBER');
const TWILIO_MESSAGING_SERVICE_SID = Deno.env.get('TWILIO_MESSAGING_SERVICE_SID');
const IP_HASH_SALT = Deno.env.get('OTP_IP_HASH_SALT') ?? SERVICE_ROLE_KEY;

const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function reply(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
}

async function sha256(text: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

function twilioConfigured() {
  return !!(TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && (TWILIO_FROM || TWILIO_MESSAGING_SERVICE_SID));
}

async function sendSms(to: string, code: string, expiresAt: string) {
  const minutes = Math.max(1, Math.round((Date.parse(expiresAt) - Date.now()) / 60_000));
  const form = new URLSearchParams({
    To: to,
    Body: `Your OnDemanders verification code is ${code}. It expires in ${minutes} minutes.`,
  });
  if (TWILIO_MESSAGING_SERVICE_SID) form.set('MessagingServiceSid', TWILIO_MESSAGING_SERVICE_SID);
  else form.set('From', TWILIO_FROM!);
  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${btoa(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`)}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form,
    },
  );
  if (!response.ok) {
    console.error('Twilio rejected the message', response.status, await response.text());
  }
  return response.ok;
}

const STATUS: Record<string, number> = {
  invalid_phone: 400,
  unknown_user: 401,
  already_verified: 409,
  phone_in_use: 409,
  resend_cooldown: 429,
  too_many_requests: 429,
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return reply(405, { error: 'method_not_allowed' });

  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return reply(401, { error: 'not_authenticated' });
  const { data: auth, error: authError } = await admin.auth.getUser(token);
  if (authError || !auth.user) return reply(401, { error: 'not_authenticated' });

  let phone: unknown;
  try {
    ({ phone } = await req.json());
  } catch {
    return reply(400, { error: 'invalid_phone' });
  }
  const parsed = typeof phone === 'string' ? parsePhoneNumberFromString(phone) : undefined;
  if (!parsed?.isValid()) return reply(400, { error: 'invalid_phone' });
  const e164 = parsed.number;

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const ipHash = ip ? await sha256(`${IP_HASH_SALT}:${ip}`) : null;

  const { data, error } = await admin.rpc('request_phone_otp', {
    p_user: auth.user.id,
    p_phone: e164,
    p_ip_hash: ipHash,
  });
  if (error) {
    console.error('request_phone_otp failed', error);
    return reply(500, { error: 'server_error' });
  }
  if (data.error) {
    return reply(STATUS[data.error] ?? 400, { error: data.error, retry_after: data.retry_after });
  }

  const result = {
    sent: true,
    phone: e164,
    expires_at: data.expires_at,
    cooldown_seconds: data.cooldown_seconds,
  };

  if (data.test_mode) {
    console.log(`SMS test mode: code for ${auth.user.id} is ${data.code}`);
    return reply(200, { ...result, test_mode: true, test_code: data.code });
  }
  if (!twilioConfigured()) {
    await admin.rpc('invalidate_phone_otp', { p_otp_id: data.otp_id });
    return reply(503, { error: 'sms_not_configured' });
  }
  if (!(await sendSms(e164, data.code, data.expires_at))) {
    await admin.rpc('invalidate_phone_otp', { p_otp_id: data.otp_id });
    return reply(502, { error: 'sms_failed' });
  }
  return reply(200, result);
});
