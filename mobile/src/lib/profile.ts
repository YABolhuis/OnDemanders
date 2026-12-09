import type { User } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';

/**
 * Account details in the user's Supabase metadata. `phone` is the number the person entered; it
 * only counts as verified once the server has checked an SMS code (user_verifications). Terms
 * acceptance is also recorded on the server; the flag here only decides which screen to show.
 */
export type ProfileMetadata = {
  first_name?: string;
  last_name?: string;
  full_name?: string;
  name?: string;
  phone?: string;
  terms_accepted?: boolean;
};

function metadata(user: User | null | undefined) {
  return (user?.user_metadata ?? {}) as ProfileMetadata;
}

/** Names, phone and terms: asked at email sign-up, and after the first Google sign-in. */
export function hasCompletedProfile(user: User | null | undefined) {
  const data = metadata(user);
  return !!(data.first_name?.trim() && data.last_name?.trim() && data.phone && data.terms_accepted);
}

/** What the completion form can fill in already, e.g. the name Google shared. */
export function profileDraft(user: User | null | undefined) {
  const data = metadata(user);
  const [first = '', ...rest] = (data.full_name ?? data.name ?? '').trim().split(/\s+/);
  return {
    firstName: data.first_name ?? first,
    lastName: data.last_name ?? rest.join(' '),
    phone: data.phone ?? null,
  };
}

export async function completeProfile(details: {
  firstName: string;
  lastName: string;
  phone: string;
}) {
  const terms = await supabase.rpc('accept_terms');
  if (terms.error) return terms.error;
  const { error } = await supabase.auth.updateUser({
    data: {
      first_name: details.firstName,
      last_name: details.lastName,
      full_name: `${details.firstName} ${details.lastName}`,
      phone: details.phone,
      terms_accepted: true,
    } satisfies ProfileMetadata,
  });
  return error;
}
