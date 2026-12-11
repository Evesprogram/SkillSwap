import { useEffect, useRef } from "react";
import "./OtpInput.css";

export interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (otp: string) => void;
  onComplete?: (otp: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  autoFocus?: boolean;
}

export function OtpInput({
  length = 6,
  value,
  onChange,
  onComplete,
  disabled = false,
  hasError = false,
  autoFocus = true,
}: OtpInputProps) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Split value into array of length
  const digits = Array.from({ length }, (_, i) => value[i] || "");

  useEffect(() => {
    if (autoFocus && inputRefs.current[0] && !disabled) {
      inputRefs.current[0].focus();
    }
  }, [autoFocus, disabled]);

  const handleInputChange = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const rawVal = e.target.value;
    // Extract only digits
    const cleanDigit = rawVal.replace(/\D/g, "");

    if (!cleanDigit) {
      // Cleared the input
      const newDigits = [...digits];
      newDigits[index] = "";
      const updatedOtp = newDigits.join("");
      onChange(updatedOtp);
      return;
    }

    // If typing multiple digits (e.g. autocomplete / fast typing)
    if (cleanDigit.length > 1) {
      handlePasteDirect(cleanDigit.slice(0, length));
      return;
    }

    const newDigits = [...digits];
    newDigits[index] = cleanDigit[cleanDigit.length - 1]; // Take the last entered digit
    const updatedOtp = newDigits.join("");
    onChange(updatedOtp);

    // Auto-focus next input
    if (index < length - 1 && cleanDigit) {
      inputRefs.current[index + 1]?.focus();
    }

    // If all digits filled
    if (
      updatedOtp.length === length &&
      !updatedOtp.includes("") &&
      onComplete
    ) {
      onComplete(updatedOtp);
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace") {
      if (!digits[index] && index > 0) {
        // Current is empty, backspace moves to and clears previous
        inputRefs.current[index - 1]?.focus();
        const newDigits = [...digits];
        newDigits[index - 1] = "";
        onChange(newDigits.join(""));
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < length - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePasteDirect = (pastedData: string) => {
    const cleanNumbers = pastedData.replace(/\D/g, "").slice(0, length);
    if (!cleanNumbers) return;

    onChange(cleanNumbers);

    // Focus the box following the last pasted digit or the last box
    const focusIndex = Math.min(cleanNumbers.length, length - 1);
    inputRefs.current[focusIndex]?.focus();

    if (cleanNumbers.length === length && onComplete) {
      onComplete(cleanNumbers);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text");
    handlePasteDirect(pasted);
  };

  return (
    <div className={`otp-input-group ${hasError ? "has-error" : ""}`}>
      {Array.from({ length }).map((_, index) => (
        <input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          autoComplete={index === 0 ? "one-time-code" : "off"}
          value={digits[index] || ""}
          disabled={disabled}
          onChange={(e) => handleInputChange(index, e)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className={`otp-digit-box ${digits[index] ? "filled" : ""} ${
            hasError ? "error" : ""
          }`}
          aria-label={`Digit ${index + 1} of verification code`}
        />
      ))}
    </div>
  );
}

export default OtpInput;
