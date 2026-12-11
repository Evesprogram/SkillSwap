import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../../api/client";
import { OtpInput } from "../../components/auth/OtpInput";
import "./VerifyEmail.css";

const INITIAL_TIMER_SECONDS = 600; // 10:00

export function ResetPasswordOtpPage() {
  const navigate = useNavigate();
  const location = useLocation();

  // Retrieve email passed from ForgotPasswordPage state, or use mock default
  const emailFromState = (location.state as { email?: string })?.email;
  const emailDisplay = emailFromState
    ? emailFromState.replace(
        /(.{2})(.*)(?=@)/,
        (_match, p1, p2) => p1 + "*".repeat(p2.length)
      )
    : "l****@gmail.com";

  const [otp, setOtp] = useState<string>("");
  const [secondsRemaining, setSecondsRemaining] = useState<number>(
    INITIAL_TIMER_SECONDS
  );
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [resendNotification, setResendNotification] = useState<string | null>(
    null
  );

  // Countdown Timer
  useEffect(() => {
    if (secondsRemaining <= 0) return;

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [secondsRemaining]);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const isExpired = secondsRemaining === 0;

  const handleVerify = async (codeToVerify?: string) => {
    const code = codeToVerify || otp;

    setErrorMessage(null);
    setSuccessMessage(null);

    if (isExpired) {
      setErrorMessage(
        "This code has expired. Please request a new verification code."
      );
      return;
    }

    if (code.length < 6) {
      setErrorMessage("Please enter all 6 digits of your verification code.");
      return;
    }

    if (!emailFromState) {
      setErrorMessage(
        "Your email address could not be found. Please restart the password reset process."
      );
      return;
    }

    setIsVerifying(true);

    try {
      const response = await api.verifyResetOtp({
        email: emailFromState,
        otpCode: code,
      });

      setSuccessMessage(
        response.message || "✓ Identity verified successfully."
      );

      setTimeout(() => {
        navigate("/reset-password", {
          state: {
            email: emailFromState,
            otpCode: code,
            verified: true,
          },
        });
      }, 700);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "The verification code is incorrect. Please try again."
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendCode = async () => {
    if (!emailFromState) {
      setErrorMessage(
        "Your email address could not be found. Please restart the password reset process."
      );
      return;
    }

    setOtp("");
    setErrorMessage(null);
    setSuccessMessage(null);
    setResendNotification(null);
    setSecondsRemaining(600);

    try {
      const response = await api.forgotPassword({
        email: emailFromState,
      });

      setResendNotification(
        response.message || `✓ New verification code sent to ${emailDisplay}.`
      );

      setTimeout(() => {
        setResendNotification(null);
      }, 4500);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Unable to resend the verification code. Please try again."
      );
    }
  };

  const handleOtpChange = (newOtp: string) => {
    setOtp(newOtp);
    if (errorMessage) {
      setErrorMessage(null);
    }
  };

  const handleOtpComplete = (completedOtp: string) => {
    handleVerify(completedOtp);
  };

  return (
    <div className="verify-wrap">
      <div className="verify-card">
        <div className="verify-icon-bubble">🔒</div>

        <h1>Verify Your Identity</h1>

        <p className="verify-instructions">
          We've sent a 6-digit verification code to:
          <br />
          <span className="verify-email-highlight">{emailDisplay}</span>
          <br />
          Enter the code below.
        </p>

        {/* Resend Notification Banner */}
        {resendNotification && (
          <div className="verify-success-banner">{resendNotification}</div>
        )}

        {/* Success Banner */}
        {successMessage && (
          <div className="verify-success-banner">{successMessage}</div>
        )}

        {/* Error Banner */}
        {errorMessage && (
          <div className="verify-error-banner">{errorMessage}</div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleVerify();
          }}
        >
          {/* Reusable OTP Input Component */}
          <OtpInput
            length={6}
            value={otp}
            onChange={handleOtpChange}
            onComplete={handleOtpComplete}
            disabled={isVerifying || isExpired}
            hasError={!!errorMessage}
            autoFocus={true}
          />

          {/* Action Button */}
          <button
            type="submit"
            className="btn-verify-submit"
            disabled={isVerifying || otp.length !== 6 || isExpired}
          >
            {isVerifying ? "Verifying Code..." : "Verify Code →"}
          </button>

          {/* Countdown & Resend Section */}
          <div className="countdown-box" style={{ marginTop: "22px" }}>
            {isExpired ? (
              <>
                <span className="countdown-timer expired">
                  ⚠️ This code has expired.
                </span>
                <button
                  type="button"
                  className="btn-resend-link"
                  onClick={handleResendCode}
                >
                  [Resend Code]
                </button>
              </>
            ) : (
              <>
                <div>
                  Didn't receive it?{" "}
                  <button
                    type="button"
                    className="btn-resend-link"
                    onClick={handleResendCode}
                  >
                    Resend Code
                  </button>
                </div>
                <div style={{ fontSize: "13px", marginTop: "4px" }}>
                  Code expires in:{" "}
                  <strong className="countdown-timer">
                    {formatTime(secondsRemaining)}
                  </strong>
                </div>
              </>
            )}
          </div>
        </form>

        <div className="verify-footer-links">
          <Link to="/forgot-password">← Change Email</Link>
          <span style={{ margin: "0 8px" }}>•</span>
          <Link to="/login">Back to Login</Link>
        </div>
      </div>
    </div>
  );
}

export default ResetPasswordOtpPage;
