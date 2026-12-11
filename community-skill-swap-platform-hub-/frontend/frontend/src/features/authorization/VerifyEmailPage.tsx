import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../../api/client";
import { OtpInput } from "../../components/auth/OtpInput";
import "./VerifyEmail.css";

const INITIAL_TIMER_SECONDS = 600; // 10:00

export function VerifyEmailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = new URLSearchParams(location.search).get("email") || "";

  // Check if we are on /verify-email/success
  const isSuccessRoute = location.pathname.includes("/success");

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

  const emailDisplay = email || "your email address";

  // Countdown Timer Effect
  useEffect(() => {
    if (isSuccessRoute) return;
    if (secondsRemaining <= 0) return;

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [secondsRemaining, isSuccessRoute]);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const isExpired = secondsRemaining === 0;

  // Handle OTP submission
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

    if (!email) {
      setErrorMessage(
        "We could not determine the email address. Please register again."
      );
      return;
    }

    if (code.length < 6) {
      setErrorMessage("Please enter all 6 digits of your verification code.");
      return;
    }

    setIsVerifying(true);

    try {
      const response = await api.verifyEmail({
        email,
        otpCode: code,
      });

      setSuccessMessage(response.message || "Email verified successfully.");

      setTimeout(() => {
        navigate("/verify-email/success");
      }, 600);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Verification failed. Please try again."
      );
    } finally {
      setIsVerifying(false);
    }
  };

  // Handle Resend Code
  const handleResendCode = async () => {
    if (!email) {
      setErrorMessage(
        "We could not determine the email address. Please register again."
      );
      return;
    }

    setOtp("");
    setErrorMessage(null);
    setSuccessMessage(null);
    setResendNotification(null);
    setSecondsRemaining(600);

    try {
      const response = await api.resendOtp({
        email,
      });

      setResendNotification(
        response.message || "A new verification code has been sent."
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

  // Auto-verify when 6 digits are typed
  const handleOtpChange = (newOtp: string) => {
    setOtp(newOtp);
    if (errorMessage) {
      setErrorMessage(null);
    }
  };

  const handleOtpComplete = (completedOtp: string) => {
    handleVerify(completedOtp);
  };

  // SUCCESS VIEW
  if (isSuccessRoute) {
    return (
      <div className="verify-wrap">
        <div className="verify-card">
          <div className="verify-icon-bubble success-bubble">🎉</div>
          <h1>Email Verified!</h1>
          <p className="verify-instructions">
            Your email address (<strong>{emailDisplay}</strong>) has been
            successfully verified. You are all set to start swapping skills with
            the South African community.
          </p>

          <div className="verify-success-banner">
            ✓ Email verified successfully.
          </div>

          <div className="success-actions">
            <Link to="/dashboard" className="btn-continue-dashboard">
              🚀 Continue to Dashboard
            </Link>
            <Link to="/skills" className="btn-browse-skills-link">
              🔍 Explore Community Skills
            </Link>
          </div>

          <div className="verify-footer-links">
            <Link to="/profile">⚙️ Account Settings</Link>
          </div>
        </div>
      </div>
    );
  }

  // VERIFY INPUT VIEW
  return (
    <div className="verify-wrap">
      <div className="verify-card">
        <div className="verify-icon-bubble">✉️</div>

        <h1>Verify Your Email</h1>

        <p className="verify-instructions">
          We've sent a 6-digit verification code to:
          <br />
          <span className="verify-email-highlight">{emailDisplay}</span>
          <br />
          Enter the code below.
        </p>

        {/* Resend Success Toast */}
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

          {/* Countdown & Expiration State */}
          <div className="countdown-box">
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
                <span>
                  Code expires in{" "}
                  <strong className="countdown-timer">
                    {formatTime(secondsRemaining)}
                  </strong>
                </span>
                <div>
                  Didn't receive the code?{" "}
                  <button
                    type="button"
                    className="btn-resend-link"
                    onClick={handleResendCode}
                  >
                    Resend Code
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Action Button */}
          <button
            type="submit"
            className="btn-verify-submit"
            disabled={isVerifying || otp.length !== 6 || isExpired}
          >
            {isVerifying ? "Verifying Code..." : "Verify Email →"}
          </button>
        </form>

        <div className="verify-footer-links">
          <Link to="/login">← Back to Login</Link>
        </div>
      </div>
    </div>
  );
}

export default VerifyEmailPage;
