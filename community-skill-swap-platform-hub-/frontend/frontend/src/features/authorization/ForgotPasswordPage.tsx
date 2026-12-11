import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api/client";
import "./Auth.css";

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const validateEmail = (val: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    if (!validateEmail(trimmedEmail)) {
      setErrorMessage(
        "Please enter a valid email address (e.g. name@example.co.za)."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await api.forgotPassword({
        email: trimmedEmail,
      });

      setSuccessMessage(
        response.message ||
          "Verification code sent. Check your email for your password reset code."
      );

      setTimeout(() => {
        navigate("/reset-password/verify", {
          state: { email: trimmedEmail },
        });
      }, 1200);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Unable to send the verification code. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="form-card">
        <div style={{ textAlign: "center", marginBottom: "16px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "50%",
              background: "var(--primary-light, #eef2ff)",
              color: "var(--primary, #6366f1)",
              fontSize: "26px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 12px",
              boxShadow: "0 4px 12px rgba(99, 102, 241, 0.2)",
            }}
          >
            🔑
          </div>
          <h2 style={{ margin: "0 0 8px 0" }}>Forgot Your Password?</h2>
          <p
            style={{
              color: "var(--text-muted, #64748b)",
              fontSize: "14.5px",
              lineHeight: 1.55,
              margin: 0,
            }}
          >
            Enter the email address associated with your SkillSwap account.
          </p>
        </div>

        {/* Success Alert */}
        {successMessage && (
          <div
            style={{
              background: "#ecfdf5",
              border: "1px solid #a7f3d0",
              color: "#065f46",
              padding: "12px 16px",
              borderRadius: "10px",
              fontSize: "14px",
              fontWeight: 600,
              marginBottom: "18px",
              lineHeight: 1.45,
            }}
          >
            <strong>✓ Verification code sent</strong>
            <div
              style={{
                fontSize: "13px",
                marginTop: "4px",
                fontWeight: "normal",
              }}
            >
              Check your email for a verification code.
            </div>
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div
            style={{
              background: "#fef2f2",
              border: "1px solid #fecaca",
              color: "#991b1b",
              padding: "12px 16px",
              borderRadius: "10px",
              fontSize: "13.5px",
              fontWeight: 600,
              marginBottom: "18px",
            }}
          >
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              placeholder="you@example.co.za"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              disabled={loading}
              autoFocus
              required
            />
          </label>

          <button
            type="submit"
            className="primary full"
            disabled={loading}
            style={{ marginTop: "10px" }}
          >
            {loading ? "Sending Code..." : "Send Verification Code →"}
          </button>

          <p className="switch" style={{ marginTop: "24px" }}>
            Remember your password? <Link to="/login">Back to Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
