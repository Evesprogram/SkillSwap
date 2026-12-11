import { Link, useNavigate } from "react-router-dom";
import { clearSession, token } from "../../../api/client";
import { ThemeToggle } from "../../ThemeToggle";
import { NotificationDropdown } from "../../notifications/NotificationDropdown";

export function Header() {
  const navigate = useNavigate();
  const logged = Boolean(token());

  const logout = () => {
    clearSession();
    navigate("/");
  };

  return (
    <header>
      <Link to="/" className="brand">
        Skill<span>Swap</span> SA
      </Link>

      <nav>
        {logged ? (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/skills">Find Skills</Link>
            <Link to="/matches">Matches</Link>
            <Link to="/swaps">My Swaps</Link>
            <Link to="/my-skills">My Skills</Link>
            <Link to="/profile">Profile</Link>

            <NotificationDropdown />

            <ThemeToggle />

            <button className="linkbtn" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>

            <ThemeToggle />

            <Link className="nav-cta" to="/register">
              Join free
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}

export default Header;
