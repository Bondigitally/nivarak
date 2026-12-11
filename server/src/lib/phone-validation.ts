
import { parsePhoneNumberWithError } from 'libphonenumber-js/max';
import { z } from 'zod';

// Accept valid mobile and fixed-line-or-mobile numbers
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

// Reusable Zod phone-number schema
export function createPhoneNumberSchema(
  message = 'Please enter a valid mobile number',
) {
  return z
    .string()
    .trim()
    .refine(isValidPhoneNumber, message);
}
