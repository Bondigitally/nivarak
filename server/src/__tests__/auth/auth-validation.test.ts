
/**
 * Auth Validation Schema — Unit Tests
 */
import { describe, it, expect } from 'vitest';
import { inviteSchema } from '../../modules/auth/auth.schema.js';

describe('Auth Schemas', () => {
  describe('inviteSchema', () => {
    const validInvite = {
      phone: '+919876543210',
      fullName: 'Test User',
      role: 'nurse',
    };

    it('accepts valid invite with role', () => {
      expect(inviteSchema.safeParse({
        ...validInvite,
        fullName: 'Priya Sharma',
      }).success).toBe(true);
    });

    it('accepts all valid roles', () => {
      for (const role of [
        'patient',
        'caregiver',
        'nurse',
        'doctor',
        'coordinator',
        'admin',
      ]) {
        const result = inviteSchema.safeParse({
          ...validInvite,
          role,
        });

        expect(result.success).toBe(true);
      }
    });

    it('rejects invalid role', () => {
      expect(
        inviteSchema.safeParse({
          ...validInvite,
          role: 'superadmin',
        }).success,
      ).toBe(false);
    });

    it('rejects missing role', () => {
      const { role, ...data } = validInvite;

      expect(inviteSchema.safeParse(data).success).toBe(false);
    });

    it('accepts valid Indian mobile number', () => {
      expect(
        inviteSchema.safeParse(validInvite).success,
      ).toBe(true);
    });

    it('rejects invalid Indian phone number', () => {
      expect(
        inviteSchema.safeParse({
          ...validInvite,
          phone: '+911234567890',
        }).success,
      ).toBe(false);
    });

    it('accepts valid international mobile number', () => {
      expect(
        inviteSchema.safeParse({
          ...validInvite,
          phone: '+447911123456',
        }).success,
      ).toBe(true);
    });

    it('rejects invalid international phone number', () => {
      expect(
        inviteSchema.safeParse({
          ...validInvite,
          phone: '+999123456789',
        }).success,
      ).toBe(false);
    });

    it('rejects Indian landline number', () => {
      expect(
        inviteSchema.safeParse({
          ...validInvite,
          phone: '+912212345678',
        }).success,
      ).toBe(false);
    });

    it('rejects malformed phone number', () => {
      expect(
        inviteSchema.safeParse({
          ...validInvite,
          phone: 'not-a-phone-number',
        }).success,
      ).toBe(false);
    });

    it('rejects missing phone number', () => {
      const { phone, ...data } = validInvite;

      expect(inviteSchema.safeParse(data).success).toBe(false);
    });

    it('trims whitespace around phone number', () => {
      expect(
        inviteSchema.safeParse({
          ...validInvite,
          phone: '  +919876543210  ',
        }).success,
      ).toBe(true);
    });

    it('rejects short full name', () => {
      expect(
        inviteSchema.safeParse({
          ...validInvite,
          fullName: 'T',
        }).success,
      ).toBe(false);
    });
  });
});
