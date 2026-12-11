import { Link } from "react-router-dom";
import "./VerifyEmail.css";

export function ResetPasswordSuccessPage() {
  return (
    <div className="verify-wrap">
      <div className="verify-card">
        <div className="verify-icon-bubble success-bubble">✓</div>

        <h1>Password Reset Successful</h1>

        <p className="verify-instructions">
          Your password has been reset successfully.
          <br />
          <br />
          You can now log in to your SkillSwap SA account using your new
          password.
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

export default ResetPasswordSuccessPage;
