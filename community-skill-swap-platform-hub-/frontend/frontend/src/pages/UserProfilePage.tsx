import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, getUser } from "../api/client";
import type { DeliveryMethod, UserProfile, UserSkillItem } from "../types";
import "./UserProfile.css";

const CATEGORY_ICONS: Record<string, string> = {
  Technology: "💻",
  Education: "📐",
  Trades: "⚡",
  Creative: "✂️",
  Business: "📊",
  Other: "💡",
};

// Shape returned by the backend for one skill
type ApiSkill = {
  id: number;
  skillName: string;
  category: string;
  isTeaching: boolean;
  proficiency: string;
  deliveryMethod: string;
  availability: string;
  description: string;
};

// Convert a backend skill into the shape this page already uses
const toSkillItem = (s: ApiSkill): UserSkillItem =>
  ({
    id: s.id,
    name: s.skillName,
    category: s.category,
    proficiency: s.proficiency,
    description: s.description,
    deliveryMethod: s.deliveryMethod,
    availability: s.availability,
  }) as unknown as UserSkillItem;

export function UserProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState<boolean>(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [requestSent, setRequestSent] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedLearnSkillId, setSelectedLearnSkillId] = useState<number | "">(
    ""
  );
  const [selectedOfferSkillId, setSelectedOfferSkillId] = useState<number | "">(
    ""
  );
  const [deliveryPreference, setDeliveryPreference] =
    useState<string>("Online");
  const [messageNote, setMessageNote] = useState<string>("");
  const [showSuccessBanner, setShowSuccessBanner] = useState<boolean>(false);

  // Your own skills, loaded from the API
  const [myTeaching, setMyTeaching] = useState<UserSkillItem[]>([]);
  const [myLearning, setMyLearning] = useState<UserSkillItem[]>([]);
  const [sending, setSending] = useState<boolean>(false);
  const [sendError, setSendError] = useState<string>("");

  const me = getUser();
  const currentUser = useMemo(
    () => ({
      id: me?.id ?? 0,
      skillsTeaching: myTeaching,
      skillsLearning: myLearning,
    }),
    [me?.id, myTeaching, myLearning]
  );
  const isOwnProfile = profile ? profile.id === currentUser.id : false;

  // True when the URL has no valid member id
  const invalidId = !id || isNaN(Number(id));

  useEffect(() => {
    if (invalidId) return;

    let isMounted = true;
    const targetId = Number(id);

    // Load this person's real profile and your own skills
    Promise.all([api.getFullProfile(targetId), api.mySkills()])
      .then(([p, mine]) => {
        if (!isMounted) return;
        const teaching = p.skills.filter((s) => s.isTeaching).map(toSkillItem);
        const learning = p.skills.filter((s) => !s.isTeaching).map(toSkillItem);

        setProfile({
          id: p.id,
          name: p.name,
          location: p.location,
          bio: p.bio,
          rating: p.averageRating ?? 0,
          reviewCount: 0,
          completedSwaps: 0,
          memberSince: "2026",
          badges: ["Verified Member"],
          teachingMethods: Array.from(
            new Set(teaching.map((s) => String(s.deliveryMethod)))
          ),
          skillsTeaching: teaching,
          skillsLearning: learning,
        } as unknown as UserProfile);

        setMyTeaching(mine.filter((s) => s.isTeaching).map(toSkillItem));
        setMyLearning(mine.filter((s) => !s.isTeaching).map(toSkillItem));
      })
      .catch(() => {
        if (isMounted) setProfile(null);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id, invalidId]);

  // Compatibility Calculation
  const compatibility = useMemo(() => {
    if (!profile || isOwnProfile) return null;

    // What they teach that current user wants to learn
    const theyCanTeachMe = profile.skillsTeaching.filter((teaching) =>
      currentUser.skillsLearning.some(
        (learning) =>
          learning.category === teaching.category ||
          teaching.name.toLowerCase().includes(learning.name.toLowerCase()) ||
          learning.name.toLowerCase().includes(teaching.name.toLowerCase())
      )
    );

    // What current user teaches that they want to learn
    const iCanTeachThem = currentUser.skillsTeaching.filter((myTeachingSkill) =>
      profile.skillsLearning.some(
        (theirLearning) =>
          theirLearning.category === myTeachingSkill.category ||
          myTeachingSkill.name
            .toLowerCase()
            .includes(theirLearning.name.toLowerCase()) ||
          theirLearning.name
            .toLowerCase()
            .includes(myTeachingSkill.name.toLowerCase())
      )
    );

    const isMutual = theyCanTeachMe.length > 0 && iCanTeachThem.length > 0;
    const isPartial = theyCanTeachMe.length > 0 || iCanTeachThem.length > 0;

    return {
      isMutual,
      isPartial,
      theyCanTeachMe,
      iCanTeachThem,
      score: isMutual ? 95 : isPartial ? 75 : 50,
    };
  }, [profile, isOwnProfile, currentUser]);

  const handleOpenSwapModal = (
    preselectLearnId?: number,
    preselectOfferId?: number
  ) => {
    if (!profile) return;

    if (preselectLearnId !== undefined) {
      setSelectedLearnSkillId(preselectLearnId);
    } else if (profile.skillsTeaching.length > 0) {
      setSelectedLearnSkillId(profile.skillsTeaching[0].id);
    }

    if (preselectOfferId !== undefined) {
      setSelectedOfferSkillId(preselectOfferId);
    } else if (currentUser.skillsTeaching.length > 0) {
      setSelectedOfferSkillId(currentUser.skillsTeaching[0].id);
    }

    const defaultSkillName =
      preselectLearnId &&
      profile.skillsTeaching.find((s) => s.id === preselectLearnId)
        ? profile.skillsTeaching.find((s) => s.id === preselectLearnId)?.name
        : profile.skillsTeaching[0]?.name || "your skills";

    // Name of the skill you are offering in return
    const offerName =
      currentUser.skillsTeaching.find(
        (s) => s.id === (preselectOfferId ?? currentUser.skillsTeaching[0]?.id)
      )?.name ?? "my skills";

    setMessageNote(
      `Hi ${profile.name}! I would love to learn ${defaultSkillName} from you. In return, I can teach you ${offerName}.`
    );
    setSendError("");

    setIsModalOpen(true);
  };

  // Saves the swap request through the API
  const handleSendSwapRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || selectedLearnSkillId === "" || selectedOfferSkillId === "")
      return;

    setSending(true);
    setSendError("");

    try {
      await api.proposeSwap({
        recipientId: profile.id,
        mySkillId: Number(selectedOfferSkillId),
        theirSkillId: Number(selectedLearnSkillId),
        // "In Person" becomes "InPerson" to match the backend value
        deliveryMethod: deliveryPreference.replace(/\s/g, ""),
        proposalNote: messageNote,
      });
      setIsModalOpen(false);
      setRequestSent(true);
      setShowSuccessBanner(true);
    } catch (err) {
      setSendError(
        err instanceof Error ? err.message : "Could not send the request."
      );
    } finally {
      setSending(false);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // 1. Loading State
  if (loading && !invalidId) {
    return (
      <div className="profile-page">
        <div className="profile-container">
          <div className="profile-loading-state">
            <div className="loading-spinner" />
            <h2>Loading Community Member Profile...</h2>
            <p>Fetching skill offers and learning goals.</p>
          </div>
        </div>
      </div>
    );
  }

  // 2. User Not Found State
  if (!profile) {
    return (
      <div className="profile-page">
        <div className="profile-container">
          <div className="profile-error-state">
            <div className="error-emoji">🔍</div>
            <h2>Member Profile Not Found</h2>
            <p>
              We couldn't find a SkillSwap member with ID #{id}. The member may
              have updated their account or the link might be incorrect.
            </p>
            <button
              className="btn-primary-action"
              onClick={() => navigate("/skills")}
            >
              ← Explore Community Skills
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">
        {/* Navigation / Top Bar */}
        <div className="profile-nav-bar">
          <Link to="/skills" className="back-link">
            ← Back to Skills Discovery
          </Link>
          {isOwnProfile && (
            <span className="own-profile-indicator">
              👤 Your Public Profile
            </span>
          )}
        </div>

        {/* Success Alert Banner */}
        {showSuccessBanner && (
          <div className="success-banner">
            <div className="success-banner-content">
              <span>🎉</span>
              <div>
                <strong>SkillSwap Request Sent!</strong> We've sent your
                proposal to {profile.name}. You'll be notified when they
                respond.
              </div>
            </div>
            <button
              className="close-banner-btn"
              onClick={() => setShowSuccessBanner(false)}
              aria-label="Dismiss alert"
            >
              ✕
            </button>
          </div>
        )}

        {/* CENTERED PROFILE HEADER CARD */}
        <div className="profile-header-card">
          <div className="avatar-wrapper">
            <div className="profile-avatar-large">
              {getInitials(profile.name)}
            </div>
            <div
              className="profile-avatar-badge"
              title="Verified SkillSwap Member"
            >
              ✓
            </div>
          </div>

          <h1 className="profile-name">{profile.name}</h1>

          {/* Role & Verification Badges */}
          <div className="profile-badges">
            {profile.badges.map((badge, idx) => (
              <span
                key={idx}
                className={`badge-tag ${
                  badge.includes("Verified")
                    ? "verified"
                    : badge.includes("Mentor")
                    ? "mentor"
                    : ""
                }`}
              >
                {badge.includes("Verified") && "🛡️ "}
                {badge.includes("Mentor") && "⭐ "}
                {badge}
              </span>
            ))}
          </div>

          {/* Location & Meta Info */}
          <div className="profile-location-row">
            <span className="location-item">📍 {profile.location}</span>
            <span>•</span>
            <span className="location-item">🇿🇦 South Africa</span>
            <span>•</span>
            <span className="location-item">
              📅 Member since {profile.memberSince}
            </span>
          </div>

          {/* Centered Bio */}
          <p className="profile-bio">&ldquo;{profile.bio}&rdquo;</p>

          {/* Action Buttons Centered */}
          <div className="profile-actions">
            {isOwnProfile ? (
              <Link to="/my-skills" className="btn-secondary-action">
                ⚙️ Manage Your Skills & Profile
              </Link>
            ) : requestSent ? (
              <button className="btn-disabled-action" disabled>
                ✓ SkillSwap Request Sent
              </button>
            ) : (
              <button
                className="btn-primary-action"
                onClick={() => handleOpenSwapModal()}
              >
                🤝 Request SkillSwap
              </button>
            )}
          </div>

          {/* Stats Grid Centered */}
          <div className="profile-stats-grid">
            <div className="stat-box">
              <span className="stat-icon">⭐</span>
              <div className="stat-content">
                <span className="stat-value">
                  {profile.rating.toFixed(1)} / 5.0
                </span>
                <span className="stat-label">{profile.reviewCount} Reviews</span>
              </div>
            </div>

            <div className="stat-box">
              <span className="stat-icon">🔄</span>
              <div className="stat-content">
                <span className="stat-value">
                  {profile.completedSwaps} Swaps
                </span>
                <span className="stat-label">Completed</span>
              </div>
            </div>

            <div className="stat-box">
              <span className="stat-icon">💻</span>
              <div className="stat-content">
                <span className="stat-value">
                  {profile.teachingMethods?.join(" & ") || "Online & In Person"}
                </span>
                <span className="stat-label">Delivery Mode</span>
              </div>
            </div>

            <div className="stat-box">
              <span className="stat-icon">📚</span>
              <div className="stat-content">
                <span className="stat-value">
                  {profile.skillsTeaching.length} Offered /{" "}
                  {profile.skillsLearning.length} Wanted
                </span>
                <span className="stat-label">Skill Catalog</span>
              </div>
            </div>
          </div>
        </div>

        {/* RECIPROCAL COMPATIBILITY SECTION */}
        {compatibility && !isOwnProfile && (
          <div className="compatibility-card">
            <div className="compat-badge-icon">
              {compatibility.isMutual ? "✨" : "💡"}
            </div>
            <div className="compat-content">
              <div className="compat-text">
                <h3>
                  {compatibility.isMutual
                    ? `Mutual Skill Match Found! (${compatibility.score}% Compatibility)`
                    : compatibility.isPartial
                    ? `Great Swap Potential! (${compatibility.score}% Match)`
                    : `Explore SkillSwap with ${profile.name}`}
                </h3>
                <p>
                  {compatibility.isMutual ? (
                    <>
                      {profile.name} teaches{" "}
                      <span className="compat-skills-pill">
                        {compatibility.theyCanTeachMe[0]?.name}
                      </span>{" "}
                      which you want to learn, and wants to learn{" "}
                      <span className="compat-skills-pill">
                        {compatibility.iCanTeachThem[0]?.name}
                      </span>{" "}
                      which you offer!
                    </>
                  ) : compatibility.theyCanTeachMe.length > 0 ? (
                    <>
                      {profile.name} teaches{" "}
                      <span className="compat-skills-pill">
                        {compatibility.theyCanTeachMe[0]?.name}
                      </span>{" "}
                      which matches your learning wishlist!
                    </>
                  ) : compatibility.iCanTeachThem.length > 0 ? (
                    <>
                      You teach{" "}
                      <span className="compat-skills-pill">
                        {compatibility.iCanTeachThem[0]?.name}
                      </span>{" "}
                      which {profile.name} is looking to learn!
                    </>
                  ) : (
                    <>
                      Propose an exchange to share your skills and learn
                      together with {profile.name}.
                    </>
                  )}
                </p>
              </div>
            </div>

            {!requestSent && (
              <button
                className="btn-compat-action"
                onClick={() =>
                  handleOpenSwapModal(
                    compatibility.theyCanTeachMe[0]?.id,
                    compatibility.iCanTeachThem[0]?.id
                  )
                }
              >
                Propose Swap Exchange →
              </button>
            )}
          </div>
        )}

        {/* SECTION 1: SKILLS THEY CAN TEACH */}
        <div className="profile-skills-section">
          <div className="section-header">
            <h2 className="section-title">
              <span>
                🎓 Skills {isOwnProfile ? "You Can" : `${profile.name} Can`}{" "}
                Teach
              </span>
              <span className="section-count-badge">
                {profile.skillsTeaching.length}
              </span>
            </h2>
          </div>

          {profile.skillsTeaching.length === 0 ? (
            <div className="empty-skills-box">
              <p>No skills currently listed for teaching.</p>
            </div>
          ) : (
            <div className="skills-cards-grid">
              {profile.skillsTeaching.map((skill: UserSkillItem) => {
                const icon = CATEGORY_ICONS[skill.category] || "💡";
                return (
                  <div key={skill.id} className="user-skill-card teaching-card">
                    <div>
                      <div className="card-top-tags">
                        <span className="cat-pill">
                          {icon} {skill.category}
                        </span>
                        <span
                          className={`proficiency-pill prof-${skill.proficiency}`}
                        >
                          {skill.proficiency}
                        </span>
                      </div>

                      <h3 className="skill-title-h4">{skill.name}</h3>

                      {skill.description && (
                        <p className="skill-desc-p">{skill.description}</p>
                      )}
                    </div>

                    <div>
                      <div className="skill-card-meta">
                        {skill.deliveryMethod && (
                          <div className="meta-row">
                            <span>
                              {skill.deliveryMethod === "Online"
                                ? "🌐"
                                : skill.deliveryMethod === "InPerson"
                                ? "🤝"
                                : "🌐/🤝"}
                            </span>
                            <span>Method: {skill.deliveryMethod}</span>
                          </div>
                        )}
                        {skill.availability && (
                          <div className="meta-row">
                            <span>🕒</span>
                            <span>Availability: {skill.availability}</span>
                          </div>
                        )}
                      </div>

                      {!isOwnProfile && (
                        <button
                          className="btn-card-action btn-card-teach"
                          onClick={() => handleOpenSwapModal(skill.id)}
                          disabled={requestSent}
                        >
                          {requestSent
                            ? "Request Pending"
                            : "Request to Learn This Skill →"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* SECTION 2: SKILLS THEY WANT TO LEARN */}
        <div className="profile-skills-section">
          <div className="section-header">
            <h2 className="section-title">
              <span>
                🎯 Skills {isOwnProfile ? "You Want" : `${profile.name} Wants`}{" "}
                To Learn
              </span>
              <span className="section-count-badge learning-count">
                {profile.skillsLearning.length}
              </span>
            </h2>
          </div>

          {profile.skillsLearning.length === 0 ? (
            <div className="empty-skills-box">
              <p>No learning goals currently listed.</p>
            </div>
          ) : (
            <div className="skills-cards-grid">
              {profile.skillsLearning.map((skill: UserSkillItem) => {
                const icon = CATEGORY_ICONS[skill.category] || "💡";
                return (
                  <div key={skill.id} className="user-skill-card learning-card">
                    <div>
                      <div className="card-top-tags">
                        <span className="cat-pill">
                          {icon} {skill.category}
                        </span>
                        <span
                          className={`proficiency-pill prof-${skill.proficiency}`}
                        >
                          Goal: {skill.proficiency}
                        </span>
                      </div>

                      <h3 className="skill-title-h4">{skill.name}</h3>

                      {skill.description && (
                        <p className="skill-desc-p">{skill.description}</p>
                      )}
                    </div>

                    <div>
                      <div className="skill-card-meta">
                        <div className="meta-row">
                          <span>🤝</span>
                          <span>Seeking Community Mentor</span>
                        </div>
                      </div>

                      {!isOwnProfile && (
                        <button
                          className="btn-card-action btn-card-learn"
                          onClick={() => handleOpenSwapModal(undefined)}
                          disabled={requestSent}
                        >
                          {requestSent
                            ? "Request Pending"
                            : "I Can Teach This Skill! →"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* INTERACTIVE SKILLSWAP MODAL */}
        {isModalOpen && (
          <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
            <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>🤝 Request SkillSwap with {profile.name}</h3>
                <button
                  className="modal-close-btn"
                  onClick={() => setIsModalOpen(false)}
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSendSwapRequest}>
                <div className="modal-body">
                  <div className="form-group">
                    <label htmlFor="learn-skill-select">
                      1. What skill do you want to learn from {profile.name}?
                    </label>
                    <select
                      id="learn-skill-select"
                      className="form-select"
                      value={selectedLearnSkillId}
                      onChange={(e) =>
                        setSelectedLearnSkillId(Number(e.target.value))
                      }
                      required
                    >
                      {profile.skillsTeaching.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.category} • {s.proficiency})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="offer-skill-select">
                      2. What skill will you offer to teach in return?
                    </label>
                    <select
                      id="offer-skill-select"
                      className="form-select"
                      value={selectedOfferSkillId}
                      onChange={(e) =>
                        setSelectedOfferSkillId(Number(e.target.value))
                      }
                      required
                    >
                      {currentUser.skillsTeaching.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.category} • {s.proficiency})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="delivery-select">
                      3. Preferred Session Delivery
                    </label>
                    <select
                      id="delivery-select"
                      className="form-select"
                      value={deliveryPreference}
                      onChange={(e) =>
                        setDeliveryPreference(e.target.value as DeliveryMethod)
                      }
                    >
                      <option value="Online">
                        🌐 Online Video (Zoom/Google Meet)
                      </option>
                      <option value="In Person">🤝 In-Person Session</option>
                      <option value="Both">🔄 Flexible / Either</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="message-note">
                      4. Introductory Note to {profile.name}
                    </label>
                    <textarea
                      id="message-note"
                      className="form-textarea"
                      value={messageNote}
                      onChange={(e) => setMessageNote(e.target.value)}
                      placeholder="Introduce yourself, mention your availability and goals..."
                      rows={4}
                      required
                    />
                    <span className="form-hint">
                      🔒 For member privacy, direct contact details will only be
                      shared once both parties accept the SkillSwap request.
                    </span>
                  </div>
                </div>

                {sendError && (
                  <p className="form-hint" style={{ color: "#ff9f7f" }}>
                    {sendError}
                  </p>
                )}

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn-secondary-action"
                    onClick={() => setIsModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary-action"
                    disabled={sending}
                  >
                    Send SkillSwap Request 🚀
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserProfilePage;