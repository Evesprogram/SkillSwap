import type { FormEvent } from "react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../../api/client";
import { PASSWORD_REQUIREMENTS } from "./passwordRequirements";
import "./VerifyEmail.css";

const REQUIREMENTS = PASSWORD_REQUIREMENTS;

export function ResetPasswordPage() {
  const navigate = useNavigate();

  const location = useLocation();

  const resetState = location.state as {
    email?: string;
    otpCode?: string;
    verified?: boolean;
  };

  const email = resetState?.email;
  const otpCode = resetState?.otpCode;

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [hasInteractedWithConfirm, setHasInteractedWithConfirm] =
    useState(false);

  // Check requirements
  const metCount = REQUIREMENTS.filter((req) => req.test(newPassword)).length;
  const allRequirementsMet = metCount === REQUIREMENTS.length;

  // Strength score and label
  const getStrengthInfo = () => {
    if (!newPassword) {
      return { score: 0, label: "None", classSuffix: "weak", activeCount: 0 };
    }
    if (metCount <= 1) {
      return { score: 1, label: "Weak", classSuffix: "weak", activeCount: 1 };
    }
    if (metCount === 2) {
      return { score: 2, label: "Fair", classSuffix: "fair", activeCount: 2 };
    }
    if (metCount === 3 || metCount === 4) {
      return { score: 3, label: "Good", classSuffix: "good", activeCount: 3 };
    }
    // All 5 met
    return {
      score: 4,
      label: newPassword.length >= 10 ? "Strong" : "Good",
      classSuffix: "strong",
      activeCount: 4,
    };
  };

  const strength = getStrengthInfo();

  // Password matching check
  const passwordsMatch =
    confirmPassword.length > 0 && newPassword === confirmPassword;
  const showMismatchError =
    hasInteractedWithConfirm &&
    confirmPassword.length > 0 &&
    newPassword !== confirmPassword;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!email || !otpCode) {
      setErrorMessage(
        "Your password reset session is invalid. Please restart the password reset process."
      );
      return;
    }

    if (!newPassword) {
      setErrorMessage("Please enter a new password.");
      return;
    }

    if (!allRequirementsMet) {
      setErrorMessage("Please ensure your password meets all requirements.");
      return;
    }

    if (!confirmPassword) {
      setErrorMessage("Please confirm your new password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.resetPassword({
        email,
        otpCode,
        newPassword,
        confirmPassword,
      });

      setSuccessMessage(response.message || "✓ Password reset successfully!");

      setTimeout(() => {
        navigate("/reset-password/success");
      }, 500);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Unable to reset your password. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="verify-wrap">
      <div className="verify-card">
        {/* Top Icon Bubble */}
        <div className="verify-icon-bubble">🔐</div>

        <h1>Create New Password</h1>
        <p className="verify-instructions">
          Enter a new password for your account.
        </p>

        {/* Success Banner */}
        {successMessage && (
          <div className="verify-success-banner">{successMessage}</div>
        )}

        {/* Error Banner */}
        {errorMessage && (
          <div className="verify-error-banner">{errorMessage}</div>
        )}

        <form onSubmit={handleSubmit} className="reset-password-form">
          {/* New Password Field */}
          <div className="auth-field-group">
            <label className="auth-field-label" htmlFor="new-password-input">
              New Password
            </label>
            <div className="password-input-wrapper">
              <input
                id="new-password-input"
                type={showNewPassword ? "text" : "password"}
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                disabled={isLoading}
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowNewPassword(!showNewPassword)}
                aria-label={showNewPassword ? "Hide password" : "Show password"}
                title={showNewPassword ? "Hide password" : "Show password"}
              >
                {showNewPassword ? "👁️" : "👁️‍🗨️"}
              </button>
            </div>
          </div>

          {/* Password Strength Indicator */}
          {newPassword.length > 0 && (
            <div className="password-strength-container">
              <div className="password-strength-header">
                <span>Password Strength</span>
                <span
                  className={`strength-label-badge strength-${strength.classSuffix}`}
                >
                  {strength.label}
                </span>
              </div>
              <div className="strength-bars-track">
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    className={`strength-bar-segment ${
                      step <= strength.activeCount
                        ? `active-${strength.classSuffix}`
                        : ""
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Confirm Password Field */}
          <div className="auth-field-group">
            <label
              className="auth-field-label"
              htmlFor="confirm-password-input"
            >
              Confirm Password
            </label>
            <div className="password-input-wrapper">
              <input
                id="confirm-password-input"
                type={showConfirmPassword ? "text" : "password"}
                className={showMismatchError ? "input-error" : ""}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setHasInteractedWithConfirm(true);
                  if (errorMessage) setErrorMessage(null);
                }}
                disabled={isLoading}
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
                title={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? "👁️" : "👁️‍🗨️"}
              </button>
            </div>
            {showMismatchError && (
              <div className="field-error-msg">⚠️ Passwords do not match.</div>
            )}
            {passwordsMatch && (
              <div
                style={{
                  color: "#16a34a",
                  fontSize: "12.5px",
                  fontWeight: 600,
                  marginTop: "5px",
                }}
              >
                ✓ Passwords match
              </div>
            )}
          </div>

          {/* Password Requirements Checklist */}
          <div className="password-requirements-card">
            <div className="password-requirements-title">
              Password Requirements
            </div>
            <ul className="password-requirements-list">
              {REQUIREMENTS.map((req) => {
                const isMet = req.test(newPassword);
                return (
                  <li
                    key={req.id}
                    className={`requirement-item ${isMet ? "met" : "unmet"}`}
                  >
                    <span className="requirement-icon">
                      {isMet ? "✓" : "○"}
                    </span>
                    <span>{req.label}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn-verify-submit"
            disabled={
              isLoading ||
              !newPassword ||
              !confirmPassword ||
              !allRequirementsMet ||
              newPassword !== confirmPassword
            }
          >
            {isLoading ? "Resetting Password..." : "Reset Password →"}
          </button>
        </form>

        {/* Footer Navigation */}
        <div className="verify-footer-links">
          <span>Remember your password? </span>
          <Link to="/login">Back to Login</Link>
        </div>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
