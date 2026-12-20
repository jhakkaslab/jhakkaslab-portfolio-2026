import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode,
} from 'libphonenumber-js';
import enLocale from 'react-phone-number-input/locale/en.json';
import { siteConfig } from '../config/siteConfig';

export interface CountryMetadata {
  iso2: CountryCode;
  name: string;
  callingCode: string;
  callingCodeDigits: string;
}

/**
 * Exclude exceptionally reserved / user-assigned region codes returned by
 * libphonenumber-js that are not officially assigned ISO 3166-1 alpha-2 codes.
 */
const EXCLUDED_NON_OFFICIAL_CODES = new Set<string>(['AC', 'TA', 'XK']);

const localeMap = enLocale as Record<string, string>;

export const SUPPORTED_COUNTRIES: CountryMetadata[] = getCountries()
  .filter((iso2) => !EXCLUDED_NON_OFFICIAL_CODES.has(iso2))
  .map((iso2) => {
    const callingCodeDigits = getCountryCallingCode(iso2);
    return {
      iso2,
      name: localeMap[iso2] ?? iso2,
      callingCode: `+${callingCodeDigits}`,
      callingCodeDigits,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name, 'en'));

const COUNTRY_BY_ISO2 = new Map<string, CountryMetadata>(
  SUPPORTED_COUNTRIES.map((country) => [country.iso2, country]),
);

export const POPULAR_COUNTRY_CODES: CountryCode[] = ['IN', 'AE', 'GB', 'US'];

export const POPULAR_COUNTRIES: CountryMetadata[] = POPULAR_COUNTRY_CODES.map((iso2) =>
  COUNTRY_BY_ISO2.get(iso2),
).filter((country): country is CountryMetadata => Boolean(country));

const POPULAR_ISO_SET = new Set<string>(POPULAR_COUNTRY_CODES);

export const REMAINING_COUNTRIES: CountryMetadata[] = SUPPORTED_COUNTRIES.filter(
  (country) => !POPULAR_ISO_SET.has(country.iso2),
);

export function getDefaultCountry(): CountryMetadata {
  return (
    COUNTRY_BY_ISO2.get(siteConfig.defaultCountry.toUpperCase()) ??
    COUNTRY_BY_ISO2.get('IN') ??
    SUPPORTED_COUNTRIES[0]
  );
}

export function getCountryByIso2(iso2: string | undefined | null): CountryMetadata {
  if (!iso2) return getDefaultCountry();
  return COUNTRY_BY_ISO2.get(iso2.toUpperCase()) ?? getDefaultCountry();
}

export function isSupportedCountryIso2(iso2: string | undefined | null): iso2 is CountryCode {
  if (!iso2) return false;
  return COUNTRY_BY_ISO2.has(iso2.toUpperCase());
}

/**
 * Keep only digits, spaces, hyphens, parentheses, and a single optional leading '+'.
 */
export function sanitizePhoneInput(raw: string): string {
  const trimmedStart = raw.replace(/^\s+/, '');
  const hasLeadingPlus = trimmedStart.startsWith('+');
  const cleaned = trimmedStart.replace(/[^\d\s()-]/g, '');
  return hasLeadingPlus ? `+${cleaned}` : cleaned;
}

/**
 * Strip a duplicate calling-code prefix if the visitor types or pastes it into
 * the national phone input (e.g. "+91 9876543210" while India is selected).
 */
export function stripDuplicateCallingCode(rawInput: string, country: CountryMetadata): string {
  const sanitized = sanitizePhoneInput(rawInput).trim();
  if (!sanitized) return '';

  const { callingCode, callingCodeDigits } = country;

  if (sanitized.startsWith(callingCode)) {
    return sanitized.slice(callingCode.length).replace(/^[\s-]+/, '');
  }

  const international00Prefix = `00${callingCodeDigits}`;
  if (sanitized.startsWith(international00Prefix)) {
    return sanitized.slice(international00Prefix.length).replace(/^[\s-]+/, '');
  }

  // Only strip bare calling-code digits (without '+') if it parses as a valid
  // full international number for the selected country (avoids eating real local numbers).
  const rawDigits = sanitized.replace(/\D/g, '');
  if (
    !sanitized.startsWith('+') &&
    rawDigits.startsWith(callingCodeDigits) &&
    rawDigits.length > callingCodeDigits.length + 5
  ) {
    const asInternational = parsePhoneNumberFromString(`+${rawDigits}`, country.iso2);
    const asNational = parsePhoneNumberFromString(rawDigits, country.iso2);
    if (
      asInternational &&
      asInternational.isValid() &&
      (!asNational || !asNational.isValid())
    ) {
      return asInternational.nationalNumber;
    }
  }

  return sanitized.replace(/^\+/, '');
}

/**
 * Normalize national input and derive the canonical E.164 value for the selected country.
 */
export function computePhoneFields(
  rawInput: string,
  country: CountryMetadata,
): { nationalPhoneNumber: string; phoneE164: string } {
  const nationalPhoneNumber = stripDuplicateCallingCode(rawInput, country);
  const digits = nationalPhoneNumber.replace(/\D/g, '');

  if (!digits) {
    return { nationalPhoneNumber: '', phoneE164: '' };
  }

  const parsed = parsePhoneNumberFromString(nationalPhoneNumber, country.iso2);
  if (parsed && parsed.country === country.iso2 && parsed.isPossible()) {
    return {
      nationalPhoneNumber,
      phoneE164: parsed.number,
    };
  }

  // Fallback for incomplete numbers while typing: clean international E.164-like string
  const strippedLeadingZero = digits.replace(/^0+/, '');
  const phoneE164 = strippedLeadingZero
    ? `${country.callingCode}${strippedLeadingZero}`
    : '';

  return { nationalPhoneNumber, phoneE164 };
}

/**
 * Validate an optional phone number strictly against the selected ISO country.
 * Returns null when valid (or empty), or a clear user-facing error message.
 */
export function validateInternationalPhone(
  nationalPhoneNumber: string,
  countryIso2: CountryCode,
): string | null {
  const trimmed = nationalPhoneNumber.trim();
  if (!trimmed) return null;

  const digits = trimmed.replace(/\D/g, '');
  if (!digits) {
    return 'Please enter a valid phone number.';
  }

  const country = getCountryByIso2(countryIso2);
  const parsed = parsePhoneNumberFromString(trimmed, country.iso2);

  if (!parsed || !parsed.isValid()) {
    return `Please enter a valid ${country.name} (${country.callingCode}) phone number.`;
  }

  return null;
}

/**
 * Case-insensitive search across country name, ISO alpha-2 code, and calling code,
 * ranked so exact ISO / calling-code / name-prefix matches appear first.
 */
export function filterCountries(query: string): CountryMetadata[] {
  const rawNormalized = query.trim().toLowerCase();
  if (!rawNormalized) return SUPPORTED_COUNTRIES;

  // Map common "uk" shorthand to ISO "gb"
  const normalized = rawNormalized === 'uk' ? 'gb' : rawNormalized;
  const digitsQuery = normalized.replace(/[^\d]/g, '');
  const hasPlus = normalized.startsWith('+');

  const scored: Array<{ country: CountryMetadata; score: number }> = [];

  for (const country of SUPPORTED_COUNTRIES) {
    const nameLower = country.name.toLowerCase();
    const isoLower = country.iso2.toLowerCase();
    const dialLower = country.callingCode.toLowerCase();
    const dialDigits = country.callingCodeDigits;

    let score = -1;

    if (isoLower === normalized) {
      score = 100;
    } else if (hasPlus && dialLower === normalized) {
      score = 95;
    } else if (!hasPlus && digitsQuery && digitsQuery === normalized && dialDigits === digitsQuery) {
      score = 95;
    } else if (nameLower === normalized) {
      score = 92;
    } else if (nameLower.startsWith(normalized)) {
      score = 80;
    } else if (nameLower.split(/[\s()-]+/).some((word) => word.startsWith(normalized))) {
      score = 70;
    } else if (isoLower.startsWith(normalized)) {
      score = 65;
    } else if (hasPlus && dialLower.startsWith(normalized)) {
      score = 60;
    } else if (!hasPlus && digitsQuery && digitsQuery === normalized && dialDigits.startsWith(digitsQuery)) {
      score = 55;
    } else if (nameLower.includes(normalized)) {
      score = 40;
    }

    if (score >= 0) {
      scored.push({ country, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.country.name.localeCompare(b.country.name, 'en'))
    .map((entry) => entry.country);
}
