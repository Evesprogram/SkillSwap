import type { FormEvent } from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, setSession } from "../../api/client";
import "./Auth.css";
import { PASSWORD_REQUIREMENTS } from "./passwordRequirements";

export type AuthMode = "login" | "register";

const SA_PROVINCES_CITIES: Record<string, string[]> = {
  Gauteng: [
    "Johannesburg",
    "Pretoria",
    "Sandton",
    "Soweto",
    "Centurion",
    "Midrand",
    "Roodepoort",
    "Kempton Park",
    "Benoni",
    "Randburg",
    "Boksburg",
    "Alberton",
    "Vanderbijlpark",
  ],
  "Western Cape": [
    "Cape Town",
    "Stellenbosch",
    "George",
    "Paarl",
    "Hermanus",
    "Knysna",
    "Mossel Bay",
    "Worcester",
    "Somerset West",
    "Oudtshoorn",
  ],
  "KwaZulu-Natal": [
    "Durban",
    "Pietermaritzburg",
    "Pinetown",
    "Richards Bay",
    "Newcastle",
    "Umhlanga",
    "Ballito",
    "Port Shepstone",
    "Ladysmith",
    "Margate",
  ],
  "Eastern Cape": [
    "Gqeberha (Port Elizabeth)",
    "East London",
    "Mthatha",
    "Makhanda (Grahamstown)",
    "Kariega (Uitenhage)",
    "Queenstown",
    "Jeffreys Bay",
    "Cradock",
  ],
  "Free State": [
    "Bloemfontein",
    "Welkom",
    "Sasolburg",
    "Bethlehem",
    "Kroonstad",
    "Harrismith",
    "Parys",
    "Phuthaditjhaba",
  ],
  Limpopo: [
    "Polokwane",
    "Thohoyandou",
    "Tzaneen",
    "Mokopane",
    "Bela-Bela",
    "Lephalale",
    "Musina",
    "Giyani",
    "Louis Trichardt (Makhado)",
  ],
  Mpumalanga: [
    "Mbombela (Nelspruit)",
    "Witbank (eMalahleni)",
    "Middelburg",
    "Secunda",
    "Standerton",
    "Barberton",
    "White River",
    "Ermelo",
  ],
  "North West": [
    "Rustenburg",
    "Mahikeng",
    "Potchefstroom",
    "Klerksdorp",
    "Brits",
    "Lichtenburg",
    "Vryburg",
  ],
  "Northern Cape": [
    "Kimberley",
    "Upington",
    "Springbok",
    "Kuruman",
    "De Aar",
    "Colesberg",
    "Kathu",
  ],
};

const PROVINCES = Object.keys(SA_PROVINCES_CITIES);

type RegisterFormData = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  province: string;
  city: string;
};

const INITIAL_REGISTER: RegisterFormData = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
  province: "",
  city: "",
};

export function AuthForm({ mode }: { mode: AuthMode }) {
  const navigate = useNavigate();

  const [regForm, setRegForm] = useState<RegisterFormData>(INITIAL_REGISTER);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const passwordMetCount = PASSWORD_REQUIREMENTS.filter((req) =>
    req.test(regForm.password)
  ).length;
  const allPasswordRequirementsMet =
    passwordMetCount === PASSWORD_REQUIREMENTS.length;

  const setRegField = (field: keyof RegisterFormData, value: string) => {
    setError("");

    setRegForm((previous) => {
      if (field === "province") {
        return {
          ...previous,
          province: value,
          city: "",
        };
      }

      return {
        ...previous,
        [field]: value,
      };
    });
  };

  const passwordsMatch =
    !regForm.confirmPassword || regForm.password === regForm.confirmPassword;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (mode === "register") {
      if (!regForm.firstName.trim()) {
        setError("Please enter your First Name.");
        return;
      }

      if (!regForm.lastName.trim()) {
        setError("Please enter your Last Name.");
        return;
      }

      if (!regForm.email.trim()) {
        setError("Please enter your Email address.");
        return;
      }

      if (!regForm.password) {
        setError("Please enter a Password.");
        return;
      }

      if (!allPasswordRequirementsMet) {
        setError("Please ensure your password meets all requirements.");
        return;
      }

      if (!regForm.confirmPassword) {
        setError("Please confirm your password.");
        return;
      }

      if (regForm.password !== regForm.confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      if (!regForm.province) {
        setError("Please select your Province.");
        return;
      }

      if (!regForm.city) {
        setError("Please select your City/Town.");
        return;
      }
    } else {
      if (!loginEmail.trim()) {
        setError("Please enter your Email address.");
        return;
      }

      if (!loginPassword) {
        setError("Please enter your Password.");
        return;
      }
    }

    setLoading(true);

    try {
      if (mode === "register") {
        await api.register({
          firstName: regForm.firstName.trim(),
          lastName: regForm.lastName.trim(),
          email: regForm.email.trim(),
          password: regForm.password,
          confirmPassword: regForm.confirmPassword,
          province: regForm.province,
          city: regForm.city,
        });

        navigate(
          `/verify-email?email=${encodeURIComponent(regForm.email.trim())}`
        );
        return;
      } else {
        const response = await api.login({
          email: loginEmail.trim(),
          password: loginPassword,
        });

        setSession(response.token, response.user);
      }

      navigate("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form
        className={`form-card ${mode === "register" ? "register-card" : ""}`}
        onSubmit={submit}
      >
        <p className="eyebrow">
          {mode === "login" ? "WELCOME BACK" : "JOIN THE COMMUNITY"}
        </p>

        <h2>{mode === "login" ? "Sign in" : "Create your profile"}</h2>

        {mode === "register" ? (
          <>
            <div className="form-row-2col">
              <label>
                First Name <span style={{ color: "#ef4444" }}>*</span>
                <input
                  required
                  placeholder="e.g. Sipho"
                  value={regForm.firstName}
                  onChange={(event) =>
                    setRegField("firstName", event.target.value)
                  }
                  autoComplete="given-name"
                />
              </label>

              <label>
                Last Name <span style={{ color: "#ef4444" }}>*</span>
                <input
                  required
                  placeholder="e.g. Dlamini"
                  value={regForm.lastName}
                  onChange={(event) =>
                    setRegField("lastName", event.target.value)
                  }
                  autoComplete="family-name"
                />
              </label>
            </div>

            <label>
              Email address <span style={{ color: "#ef4444" }}>*</span>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={regForm.email}
                onChange={(event) => setRegField("email", event.target.value)}
                autoComplete="email"
              />
            </label>

            <label>
              Password <span style={{ color: "#ef4444" }}>*</span>
              <div className="auth-password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={regForm.password}
                  onChange={(event) =>
                    setRegField("password", event.target.value)
                  }
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  className="auth-password-toggle-btn"
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </div>
            </label>

            {/* Password Requirements Checklist */}
            <div className="password-requirements-card">
              <div className="password-requirements-title">
                Password must contain:
              </div>
              <ul className="password-requirements-list">
                {PASSWORD_REQUIREMENTS.map((req) => {
                  const isMet = req.test(regForm.password);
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

            <label>
              Confirm Password <span style={{ color: "#ef4444" }}>*</span>
              <div className="auth-password-wrapper">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={regForm.confirmPassword}
                  onChange={(event) =>
                    setRegField("confirmPassword", event.target.value)
                  }
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="auth-password-toggle-btn"
                  onClick={() =>
                    setShowConfirmPassword((previous) => !previous)
                  }
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                  title={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </div>
              {!passwordsMatch && (
                <div className="auth-field-error">
                  ⚠️ Passwords do not match.
                </div>
              )}
              {regForm.confirmPassword && passwordsMatch && (
                <div
                  style={{
                    color: "#16a34a",
                    fontSize: "12px",
                    fontWeight: 600,
                    marginTop: "4px",
                  }}
                >
                  ✓ Passwords match
                </div>
              )}
            </label>

            <div className="form-row-2col">
              <label>
                Province <span style={{ color: "#ef4444" }}>*</span>
                <select
                  required
                  value={regForm.province}
                  onChange={(event) =>
                    setRegField("province", event.target.value)
                  }
                >
                  <option value="">Select Province</option>

                  {PROVINCES.map((province) => (
                    <option key={province} value={province}>
                      {province}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                City / Town <span style={{ color: "#ef4444" }}>*</span>
                <select
                  required
                  disabled={!regForm.province}
                  value={regForm.city}
                  onChange={(event) => setRegField("city", event.target.value)}
                >
                  <option value="">
                    {regForm.province
                      ? "Select City / Town"
                      : "Select Province first"}
                  </option>

                  {(SA_PROVINCES_CITIES[regForm.province] || []).map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </>
        ) : (
          <>
            <label>
              Email address
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={loginEmail}
                onChange={(event) => {
                  setLoginEmail(event.target.value);
                  setError("");
                }}
                autoComplete="email"
              />
            </label>

            <label>
              Password
              <div className="auth-password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(event) => {
                    setLoginPassword(event.target.value);
                    setError("");
                  }}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="auth-password-toggle-btn"
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </div>
            </label>

            <div
              style={{
                textAlign: "right",
                marginTop: "-8px",
                marginBottom: "16px",
              }}
            >
              <Link
                to="/forgot-password"
                style={{
                  fontSize: "13px",
                  color: "var(--primary, #6366f1)",
                  textDecoration: "none",
                  fontWeight: 600,
                }}
              >
                Forgot password?
              </Link>
            </div>
          </>
        )}

        {error && <div className="error">{error}</div>}

        <button
          className="primary full"
          disabled={loading || (mode === "register" && !passwordsMatch)}
        >
          {loading
            ? "Processing..."
            : mode === "login"
            ? "Sign in"
            : "Create account"}
        </button>

        <p className="switch">
          {mode === "login" ? (
            <>
              New to SkillSwap? <Link to="/register">Create an account</Link>
            </>
          ) : (
            <>
              Already have an account? <Link to="/login">Sign in</Link>
            </>
          )}
        </p>
      </form>
    </div>
  );
}

export default AuthForm;
