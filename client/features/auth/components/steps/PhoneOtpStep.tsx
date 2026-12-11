'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { PhoneField } from '@/features/auth/components/primitives/PhoneField';
import { OtpVerifyStep } from '@/features/auth/components/steps/OtpVerifyStep';
import { isValidPhoneNumber } from '@/features/auth/lib/phone-validation';


interface PhoneOtpStepProps {
  onSendOtp: (phone: string) => Promise<void>;
  onVerified: (phone: string, otp: string) => Promise<void>;
  submitLabel?: string;
  /** Called when the step moves between phone entry and OTP entry */
  onPhaseChange?: (phase: 'phone' | 'otp', phone: string) => void;
  /** Restore OTP UI after a parent flow remount */
  initialPhone?: string;
  initialOtpSent?: boolean;
  length?: number;
}

const HISTORY_KEY = 'nivarak-phone-otp';

export function PhoneOtpStep({
  onSendOtp,
  onVerified,
  submitLabel = 'Continue',
  onPhaseChange,
  initialPhone,
  initialOtpSent = false,
  length = 6,
}: PhoneOtpStepProps) {
  const [phone, setPhone] = useState(initialPhone || '+91');
  const [otpSent, setOtpSent] = useState(initialOtpSent);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Prevent double-handling of popstate
  const isHandlingPop = useRef(false);

  // Handle browser Back button
  useEffect(() => {
    function onPopState(event: PopStateEvent) {
      // Only react if we are currently on the OTP step
      if (!otpSent || isHandlingPop.current) return;

      isHandlingPop.current = true;
      setOtpSent(false);
      setError(null);
      onPhaseChange?.('phone', phone);
      // Reset flag on next tick
      requestAnimationFrame(() => {
        isHandlingPop.current = false;
      });
    }

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [otpSent, phone, onPhaseChange]);

  async function handleSendOtp() {
    setError(null);
    if (!isValidPhoneNumber(phone)) {
      setError('Please enter a valid mobile number');
      return;
    }

    setLoading(true);
    try {
      await onSendOtp(phone);
      setOtpSent(true);
      onPhaseChange?.('otp', phone);

      // Push a history entry so browser Back returns to phone step
      window.history.pushState({ [HISTORY_KEY]: 'otp' }, '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(otp: string) {
    await onVerified(phone, otp);
  }

  function handleChangePhone() {
    // Prefer going back in history so we don't leave a dangling entry
    if (window.history.state?.[HISTORY_KEY] === 'otp') {
      isHandlingPop.current = true; // prevent the popstate handler from running twice
      window.history.back();
      // The popstate listener will clear otpSent
      // Fallback in case history.back() doesn't fire (rare)
      setTimeout(() => {
        if (otpSent) {
          setOtpSent(false);
          setError(null);
          onPhaseChange?.('phone', phone);
        }
        isHandlingPop.current = false;
      }, 50);
    } else {
      // Fallback if no history entry exists
      setOtpSent(false);
      setError(null);
      onPhaseChange?.('phone', phone);
    }
  }

  if (otpSent) {
    return (
      <OtpVerifyStep
        destination={phone}
        submitLabel={submitLabel}
        changeDestinationLabel="Change Phone Number"
        showHeading={false}
        onVerify={handleVerify}
        onResend={() => onSendOtp(phone)}
        onChangeDestination={handleChangePhone}
        length={length}
      />
    );
  }

  return (
    <div className="flex w-full flex-col gap-1">
      <PhoneField
        id="phone"
        label="Phone number"
        value={phone}
        onChange={setPhone}
        placeholder="Enter your phone number"
        disabled={loading}
        error={error ?? undefined}
      />

      <Button
        size="cta"
        className="w-full"
        loading={loading}
        onClick={handleSendOtp}
        disabled={!isValidPhoneNumber(phone)}
      >
        Send OTP
      </Button>
    </div>
  );
}
