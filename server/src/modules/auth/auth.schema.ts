
import { z } from 'zod';
import { createPhoneNumberSchema } from '../../lib/phone-validation.js';

export const inviteSchema = z.object({
  phone: createPhoneNumberSchema(
    'Must be a valid mobile number'
  ),
  fullName: z.string().min(2).max(255),
  role: z.enum([
    'patient',
    'caregiver',
    'nurse',
    'doctor',
    'coordinator',
    'admin',
  ]),
});
