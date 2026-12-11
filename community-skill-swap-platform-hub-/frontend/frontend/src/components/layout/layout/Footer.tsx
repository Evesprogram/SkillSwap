import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="main-footer">
      <div className="footer-container">
        <div className="footer-brand">
          <Link to="/" className="brand">
            Skill<span>Swap</span> SA
          </Link>
          <p className="footer-tagline">
            Empowering communities across South Africa through reciprocal
            peer-to-peer knowledge sharing.
          </p>
        </div>

        <div className="footer-links">
          <h4>Explore</h4>
          <Link to="/">Home</Link>
          <Link to="/skills">Find Skills</Link>
          <Link to="/register">Create Profile</Link>
          <Link to="/dashboard">Dashboard</Link>
        </div>

        <div className="footer-badges">
          <h4>Community</h4>
          <div className="sa-badge">
            <MapPin size={20} strokeWidth={2} />
            <div>
              <strong>Built for South Africa</strong>
              <small>Accessible learning for everyone</small>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} SkillSwap SA. Free & Open Community
          Platform.
        </p>
      </div>
    </footer>
  );
}

export default Footer;