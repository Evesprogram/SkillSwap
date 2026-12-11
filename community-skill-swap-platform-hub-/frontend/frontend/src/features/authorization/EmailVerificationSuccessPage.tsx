import { Link } from "react-router-dom";
import "./VerifyEmail.css";

export function EmailVerificationSuccessPage() {
  return (
    <div className="verify-wrap">
      <div className="verify-card">
        <div className="verify-icon-bubble success-bubble">✓</div>

        <h1>Email Verified</h1>

        <p className="verify-instructions">
          Your email address has been successfully verified.
          <br />
          <br />
          You&apos;re ready to start using SkillSwap SA.
        </p>

        <div className="success-actions">
          <Link to="/login" className="btn-continue-dashboard">
            Continue to Login →
          </Link>
        </div>

        <div className="verify-footer-links">
          <Link to="/">← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}

export default EmailVerificationSuccessPage;
