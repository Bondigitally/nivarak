
import { parsePhoneNumberWithError } from 'libphonenumber-js/max';
import type { CountryCode } from 'libphonenumber-js';

// Returns true or false if the number is a valid mobile number
export function isValidPhoneNumber(value: string): boolean {
  try {
    const phone = parsePhoneNumberWithError(value, {
      extract: false,
    });
    const type = phone.getType();
    return (
        phone.isValid() &&
        (type === 'MOBILE' || type === 'FIXED_LINE_OR_MOBILE')
      );
  } catch {
    return false;
  }
}

// Returns E.164 number or null if invalid
export function normalizePhoneNumber(
  value: string,
  defaultCountry?: CountryCode,
): string | null {
  try {
    const phone = parsePhoneNumberWithError(value, {
      defaultCountry,
      extract: false,
    });
    // accepts only mobile numbers and fixed line numbers, don't accpet landline numbers.
    const type = phone.getType();
    return phone.isValid() &&
      (type === 'MOBILE' || type === 'FIXED_LINE_OR_MOBILE')
      ? phone.number
      : null;
  } catch {
    return null;
  }
}
