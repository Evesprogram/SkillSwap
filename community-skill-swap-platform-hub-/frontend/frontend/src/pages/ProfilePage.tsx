import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, clearSession } from "../api/client";
import "./Profile.css";

const PROVINCES = [
  "Gauteng",
  "Western Cape",
  "KwaZulu-Natal",
  "Eastern Cape",
  "Free State",
  "Limpopo",
  "Mpumalanga",
  "North West",
  "Northern Cape",
];

const CITIES_BY_PROVINCE: Record<string, string[]> = {
  Gauteng: [
    "Johannesburg",
    "Pretoria",
    "Soweto",
    "Midrand",
    "Centurion",
    "Benoni",
    "Boksburg",
    "Germiston",
  ],
  "Western Cape": ["Cape Town", "Stellenbosch", "George", "Paarl", "Worcester"],
  "KwaZulu-Natal": ["Durban", "Pietermaritzburg", "Richards Bay", "Newcastle"],
  "Eastern Cape": ["Gqeberha", "East London", "Mthatha", "Grahamstown"],
  "Free State": ["Bloemfontein", "Welkom", "Bethlehem", "QwaQwa"],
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
  Mpumalanga: ["Mbombela", "Nelspruit", "Emalahleni", "Secunda", "Middelburg"],
  "North West": ["Mahikeng", "Rustenburg", "Klerksdorp", "Potchefstroom"],
  "Northern Cape": ["Kimberley", "Upington", "Kuruman", "De Aar"],
};

export function ProfilePage() {
  const navigate = useNavigate();

  const [userId, setUserId] = useState<number | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");

  // Contact preferences, loaded from the API
  const [contactByEmail, setContactByEmail] = useState<boolean>(true);
  const [contactByWhatsApp, setContactByWhatsApp] = useState<boolean>(false);
  const [whatsAppNumber, setWhatsAppNumber] = useState<string>("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // Errors from saving are shown inside the form, so the form stays visible
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const user = await api.me();
        setUserId(user.id);
        setFullName(user.name);
        setEmail(user.email);
        setBio(user.bio || "");

        const prefs = await api.getContactPreferences();
        setContactByEmail(prefs.contactByEmail);
        setContactByWhatsApp(prefs.contactByWhatsApp);
        setWhatsAppNumber(prefs.whatsAppNumber || "");

        const locationParts = user.location
          .split(",")
          .map((part) => part.trim());

        if (locationParts.length >= 2) {
          setCity(locationParts[0]);
          setProvince(locationParts[1]);
        } else {
          setCity(user.location);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load your profile."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);
  // Toast Notification State
  const [showSuccessToast, setShowSuccessToast] = useState<boolean>(false);
  const [saving, setSaving] = useState(false);

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaveError("");
      setSaving(true);

      const nameParts = fullName.trim().split(/\s+/);

      if (nameParts.length < 2) {
        setSaveError("Please enter your first and last name.");
        return;
      }

      if (contactByWhatsApp && !whatsAppNumber.trim()) {
        setSaveError("Enter your WhatsApp number or turn WhatsApp off.");
        return;
      }

      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(" ");

      await api.updateProfile({
        firstName,
        lastName,
        province,
        city,
        bio,
      });

      const saved = await api.updateContactPreferences({
        contactByEmail,
        contactByWhatsApp,
        whatsAppNumber: whatsAppNumber.trim() || null,
      });

      // Show the cleaned up number returned by the server
      setWhatsAppNumber(saved.whatsAppNumber || "");

      setShowSuccessToast(true);

      setTimeout(() => {
        setShowSuccessToast(false);
      }, 4000);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Failed to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    clearSession();
    navigate("/login");
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return <div className="profile-settings-page">Loading profile...</div>;
  }

  if (error) {
    return (
      <div className="profile-settings-page">
        <p>Failed to load profile: {error}</p>
      </div>
    );
  }

  return (
    <div className="profile-settings-page">
      <div className="profile-settings-container">
        {/* Navigation Bar */}
        <div className="settings-nav-bar">
          <Link to="/dashboard" className="back-link">
            ← Back to Dashboard
          </Link>
          <Link to={userId ? `/users/${userId}` : "#"} className="back-link">
            👤 View Public Profile
          </Link>
        </div>

        {/* Success Alert Toast */}
        {showSuccessToast && (
          <div className="action-toast">
            <span>✓ Changes saved successfully</span>
            <button
              className="close-toast-btn"
              onClick={() => setShowSuccessToast(false)}
              aria-label="Close notification"
            >
              ✕
            </button>
          </div>
        )}

        {/* Header Card */}
        <div className="settings-header-card">
          <div className="settings-avatar-circle">
            {getInitials(fullName || "User")}
          </div>
          <div className="settings-header-text">
            <h1>Account & Profile Settings</h1>
            <p>
              Manage your personal information, privacy, and partner contact
              preferences.
            </p>
          </div>
        </div>

        {/* Main Settings Form */}
        <form onSubmit={handleSaveChanges} className="settings-form">
          {/* SECTION 1: PERSONAL INFORMATION */}
          <div className="settings-section-card">
            <h2 className="section-head-title">
              <span>👤</span> Personal Information
            </h2>

            <div className="form-grid-2col">
              <div className="form-group">
                <label htmlFor="full-name-input">Full Name</label>
                <input
                  id="full-name-input"
                  type="text"
                  className="form-input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email-input">Email Address</label>
                <input
                  id="email-input"
                  type="email"
                  className="form-input"
                  value={email}
                  readOnly
                  placeholder="name@example.co.za"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="province-select">Province</label>
                <select
                  id="province-select"
                  className="form-select"
                  value={province}
                  onChange={(e) => {
                    const newProvince = e.target.value;
                    setProvince(newProvince);
                    setCity(CITIES_BY_PROVINCE[newProvince]?.[0] || "");
                  }}
                  required
                >
                  {PROVINCES.map((prov) => (
                    <option key={prov} value={prov}>
                      {prov}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="city-select">City / Town</label>

                <select
                  id="city-select"
                  className="form-select"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                >
                  {(CITIES_BY_PROVINCE[province] || []).map((cityName) => (
                    <option key={cityName} value={cityName}>
                      {cityName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group full-width">
                <label htmlFor="bio-textarea">Bio / About You</label>
                <textarea
                  id="bio-textarea"
                  className="form-textarea"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell the SkillSwap community about your background, what you teach, and what you'd like to learn..."
                  rows={4}
                  required
                />
                <span className="form-hint-text">
                  This bio will be shown on your public profile.
                </span>
              </div>
            </div>
          </div>

          {/* SECTION 2: CONTACT PREFERENCES & PRIVACY */}
          <div className="settings-section-card">
            <h2 className="section-head-title">
              <span>📱</span> Contact Preferences
            </h2>

            {/* Privacy Guarantee Banner */}
            <div className="privacy-explainer-banner">
              <span className="privacy-icon">🔒</span>
              <div className="privacy-text">
                <p>
                  <strong>Privacy Notice:</strong> Your contact information is
                  not displayed publicly. It is only used for communication with
                  an accepted SkillSwap partner.
                </p>
              </div>
            </div>

            <div className="form-group">
              <label>
                How would you like SkillSwap partners to contact you?
              </label>
              <div className="checkbox-cards-group">
                <label
                  className={`checkbox-option-card ${
                    contactByEmail ? "checked" : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    className="checkbox-input"
                    checked={contactByEmail}
                    onChange={(e) => setContactByEmail(e.target.checked)}
                  />
                  <div className="checkbox-content">
                    <span className="checkbox-title">✉️ Email</span>
                    <span className="checkbox-sub">
                      Receive session requests and coordination notes via email
                    </span>
                  </div>
                </label>

                <label
                  className={`checkbox-option-card ${
                    contactByWhatsApp ? "checked" : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    className="checkbox-input"
                    checked={contactByWhatsApp}
                    onChange={(e) => setContactByWhatsApp(e.target.checked)}
                  />
                  <div className="checkbox-content">
                    <span className="checkbox-title">💬 WhatsApp</span>
                    <span className="checkbox-sub">
                      Direct WhatsApp messaging with matched and accepted swap
                      partners
                    </span>
                  </div>
                </label>
              </div>
            </div>

            {/* Contact Details Inputs */}
            <div className="form-grid-2col">
              <div className="form-group">
                <label htmlFor="pref-email-input">Contact Email</label>
                <input
                  id="pref-email-input"
                  type="email"
                  className="form-input"
                  value={email}
                  readOnly
                  disabled={!contactByEmail}
                />
                <span className="form-hint-text">
                  This is your account email. Partners see it only after a swap
                  is accepted.
                </span>
              </div>

              <div className="form-group">
                <label htmlFor="pref-whatsapp-input">WhatsApp Number</label>
                <input
                  id="pref-whatsapp-input"
                  type="tel"
                  className="form-input"
                  value={whatsAppNumber}
                  onChange={(e) => setWhatsAppNumber(e.target.value)}
                  placeholder="+27 82 123 4567"
                  disabled={!contactByWhatsApp}
                  required={contactByWhatsApp}
                />
                <span className="form-hint-text">
                  Use +27 or start with 0, for example 082 123 4567
                </span>
              </div>
            </div>
          </div>

          {saveError && (
            <p className="form-hint-text" style={{ color: "#ff9f7f" }}>
              {saveError}
            </p>
          )}

          {/* Save Button */}
          <div className="settings-actions-footer">
            <button
              type="submit"
              className="btn-save-profile"
              disabled={saving}
            >
              {saving ? "Saving..." : "💾 Save Changes"}
            </button>
          </div>
        </form>

        {/* SECTION 3: DANGER ZONE / ACCOUNT SETTINGS */}
        <div className="settings-danger-card">
          <div className="danger-text-group">
            <h3>⚠️ Account Settings</h3>
            <p>
              Signed in as <strong>{email}</strong>. End your current session
              securely.
            </p>
          </div>

          <button
            type="button"
            className="btn-logout-action"
            onClick={handleLogout}
          >
            🚪 Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;