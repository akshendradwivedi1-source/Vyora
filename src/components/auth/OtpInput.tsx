"use client";

import React, { useEffect, useRef } from "react";
import { getOtpLength } from "@/lib/config";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  autoFocus?: boolean;
  length?: number;
}

export function OtpInput({
  value,
  onChange,
  disabled = false,
  hasError = false,
  autoFocus = true,
  length = getOtpLength(),
}: OtpInputProps) {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] ?? "");

  useEffect(() => {
    if (autoFocus && !disabled) {
      inputsRef.current[0]?.focus();
    }
  }, [autoFocus, disabled]);

  const setDigitAt = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, "");
    if (!cleaned) {
      const next = digits.slice();
      next[index] = "";
      onChange(next.join(""));
      return;
    }

    const next = digits.slice();
    for (let i = 0; i < cleaned.length && index + i < length; i++) {
      next[index + i] = cleaned[i];
    }
    onChange(next.join("").slice(0, length));

    const focusIdx = Math.min(length - 1, index + cleaned.length);
    inputsRef.current[focusIdx]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (digits[index]) {
        const next = digits.slice();
        next[index] = "";
        onChange(next.join(""));
      } else if (index > 0) {
        const next = digits.slice();
        next[index - 1] = "";
        onChange(next.join(""));
        inputsRef.current[index - 1]?.focus();
      }
      e.preventDefault();
      return;
    }
    if (e.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus();
      e.preventDefault();
      return;
    }
    if (e.key === "ArrowRight" && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
      e.preventDefault();
      return;
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;
    onChange(pasted);
    const focusIdx = Math.min(length - 1, pasted.length - 1);
    inputsRef.current[focusIdx]?.focus();
  };

  const gridColsClass = length === 8 ? "grid-cols-8 gap-1.5 sm:gap-2" : "grid-cols-6 gap-2 sm:gap-3";

  return (
    <div
      className={`grid ${gridColsClass}`}
      role="group"
      aria-label={`${length}-digit verification code`}
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputsRef.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={length}
          autoComplete={index === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${index + 1}`}
          value={digit}
          disabled={disabled}
          onChange={(e) => setDigitAt(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className={`h-12 sm:h-14 w-full min-w-0 rounded-xl sm:rounded-2xl border bg-black/50 text-center font-heading text-lg sm:text-xl font-extrabold text-white transition-all duration-200 focus:outline-none disabled:opacity-50 ${
            hasError
              ? "border-rose-400/80 bg-rose-500/10 shadow-[0_0_16px_rgba(244,63,94,0.28)]"
              : digit
              ? "border-[#C8FF2E]/80 bg-[#C8FF2E]/[0.07] shadow-[0_0_16px_rgba(200,255,46,0.18)]"
              : "border-white/15 focus:border-[#C8FF2E] focus:shadow-[0_0_18px_rgba(200,255,46,0.25)]"
          }`}
        />
      ))}
    </div>
  );
}
