import {
  type CountryCode,
  getCountryCallingCode,
  isSupportedCountry,
  parsePhoneNumberFromString,
} from 'libphonenumber-js';

import { COUNTRIES, type Country } from '@/lib/countries';

export const DEFAULT_PHONE_COUNTRY = 'NL';

export type PhoneCountry = Country & { dialCode: string };

/** The countries with their own calling code; a few territories without one are left out. */
export const PHONE_COUNTRIES: PhoneCountry[] = COUNTRIES.filter((country) =>
  isSupportedCountry(country.code),
).map((country) => ({
  ...country,
  dialCode: `+${getCountryCallingCode(country.code as CountryCode)}`,
}));

export function phoneCountry(code: string) {
  return (
    PHONE_COUNTRIES.find((country) => country.code === code) ??
    PHONE_COUNTRIES.find((country) => country.code === DEFAULT_PHONE_COUNTRY)!
  );
}

/**
 * The number in E.164 form (+31612345678), or `null` when it isn't a valid number. A number typed
 * with its own + prefix wins over the picked country.
 */
export function toE164(countryCode: string, input: string) {
  const parsed = parsePhoneNumberFromString(input.trim(), countryCode as CountryCode);
  return parsed?.isValid() ? parsed.number : null;
}

/** Splits a stored E.164 number back into country and national number for the form. */
export function splitPhone(e164: string | null | undefined) {
  const parsed = e164 ? parsePhoneNumberFromString(e164) : undefined;
  return {
    country: (parsed?.country ?? DEFAULT_PHONE_COUNTRY) as string,
    national: parsed ? parsed.formatNational() : '',
  };
}

export function formatPhone(e164: string) {
  return parsePhoneNumberFromString(e164)?.formatInternational() ?? e164;
}
