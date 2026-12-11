import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import type { SkillMatchItem } from "../data/mockMatches";
import type { ReciprocalMatch } from "../types";
import { SKILL_CATEGORIES } from "../types";
import "./Matches.css";

const LOCATIONS = [
  "All Locations",
  "Eastern Cape",
  "Free State",
  "Gauteng",
  "KwaZulu-Natal",
  "Limpopo",
  "Mpumalanga",
  "Northern Cape",
  "North West",
  "Western Cape",
];

const TEACHING_METHODS = ["All Methods", "Online", "In Person", "Both"];

export function MatchesPage() {
  const [matches, setMatches] = useState<SkillMatchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load reciprocal matches from the backend
  useEffect(() => {
    let cancelled = false;

    const loadMatches = async () => {
      try {
        const reciprocalMatches = await api.reciprocalMatches();
        if (cancelled) return;

        const mappedMatches: SkillMatchItem[] = reciprocalMatches.map(
          (match: ReciprocalMatch, index) => ({
            id: index + 1,

            userId: match.matchedUserId,

            mySkillId: match.mySkillId,
            theirSkillId: match.theirSkillId,

            userName: match.matchedUserName,

            userAvatarInitials: match.matchedUserName
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase(),

            location: `${match.city}, ${match.province}`,
            province: match.province,

            // Temporary because the reciprocal endpoint does not currently
            // return the user's actual rating.
            rating: match.partnerRating,

            matchPercentage: match.locationScore,

            matchStrength:
              match.locationScore >= 90
                ? "Strong"
                : match.locationScore >= 75
                ? "Great"
                : "Potential",

            theyCanTeach: {
              name: match.skillTheyTeach,
              category: match.categoryTheyTeach,
              deliveryMethod:
                match.deliveryMethod === "InPerson"
                  ? "In Person"
                  : match.deliveryMethod,
              icon: "🎓",
            },

            theyWantToLearn: {
              name: match.skillYouTeach,
              category: match.categoryYouTeach,
              icon: "🎯",
            },

            youCanTeach: {
              name: match.skillYouTeach,
              category: match.categoryYouTeach,
              icon: "💻",
            },

            youWantToLearn: {
              name: match.skillTheyTeach,
              category: match.categoryTheyTeach,
              icon: "🎯",
            },

            whyWeMatch: [
              `${match.matchedUserName} can teach you ${match.skillTheyTeach}`,
              `You can teach ${match.matchedUserName} ${match.skillYouTeach}`,
              `Location compatibility: ${match.locationScore}%`,
            ],

            deliveryMethods:
              match.deliveryMethod === "Both"
                ? ["Online", "In Person", "Both"]
                : match.deliveryMethod === "InPerson"
                ? ["In Person"]
                : ["Online"],
          })
        );

        setMatches(mappedMatches);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load reciprocal matches."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadMatches();

    return () => {
      cancelled = true;
    };
  }, []);

  // Filter States
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedLocation, setSelectedLocation] =
    useState<string>("All Locations");
  const [selectedMethod, setSelectedMethod] = useState<string>("All Methods");

  // Requested Swap IDs state
  const [sentRequestIds, setSentRequestIds] = useState<Set<number>>(new Set());

  // Modal State
  const [activeModalMatch, setActiveModalMatch] =
    useState<SkillMatchItem | null>(null);

  const [proposalNote, setProposalNote] = useState<string>("");

  const [proposalDeliveryMethod, setProposalDeliveryMethod] =
    useState<string>("Online");

  const [sendingRequest, setSendingRequest] = useState(false);

  // Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);

    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Filtered Matches
  const filteredMatches = useMemo(() => {
    return matches.filter((item) => {
      // 1. Search Query
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();

        const matchesQuery =
          item.userName.toLowerCase().includes(query) ||
          item.theyCanTeach.name.toLowerCase().includes(query) ||
          item.theyWantToLearn.name.toLowerCase().includes(query) ||
          item.youCanTeach.name.toLowerCase().includes(query) ||
          item.youWantToLearn.name.toLowerCase().includes(query) ||
          item.location.toLowerCase().includes(query);

        if (!matchesQuery) {
          return false;
        }
      }

      // 2. Category Filter
      if (selectedCategory !== "All") {
        const matchesCategory =
          item.theyCanTeach.category === selectedCategory ||
          item.theyWantToLearn.category === selectedCategory ||
          item.youCanTeach.category === selectedCategory ||
          item.youWantToLearn.category === selectedCategory;

        if (!matchesCategory) {
          return false;
        }
      }

      // 3. Location Filter
      if (selectedLocation !== "All Locations") {
        if (
          !item.province.includes(selectedLocation) &&
          !item.location.includes(selectedLocation)
        ) {
          return false;
        }
      }

      // 4. Teaching Method
      if (selectedMethod !== "All Methods") {
        if (selectedMethod === "Both") {
          if (
            !item.deliveryMethods.includes("Both") &&
            !(
              item.deliveryMethods.includes("Online") &&
              item.deliveryMethods.includes("In Person")
            )
          ) {
            return false;
          }
        } else {
          if (
            !item.deliveryMethods.includes(selectedMethod) &&
            !item.deliveryMethods.includes("Both")
          ) {
            return false;
          }
        }
      }

      return true;
    });
  }, [matches, searchTerm, selectedCategory, selectedLocation, selectedMethod]);

  const handleOpenRequestModal = (match: SkillMatchItem) => {
    setActiveModalMatch(match);

    const defaultMethod = match.deliveryMethods.includes("Online")
      ? "Online"
      : match.deliveryMethods.includes("In Person")
      ? "InPerson"
      : "Both";

    setProposalDeliveryMethod(defaultMethod);

    setProposalNote(
      `Hi ${match.userName}! I noticed we have a great skill match. I'd love to learn ${match.theyCanTeach.name} with you, and in return teach you ${match.youCanTeach.name}. Looking forward to connecting!`
    );
  };

  const handleSendRequest = async (e: FormEvent) => {
    e.preventDefault();

    if (!activeModalMatch || sendingRequest) {
      return;
    }

    try {
      setSendingRequest(true);

      await api.proposeSwap({
        recipientId: activeModalMatch.userId,
        mySkillId: activeModalMatch.mySkillId,
        theirSkillId: activeModalMatch.theirSkillId,
        deliveryMethod: proposalDeliveryMethod,
        proposalNote: proposalNote.trim() || null,
      });

      setSentRequestIds((prev) => new Set(prev).add(activeModalMatch.id));

      showToast(
        `✓ SkillSwap request sent to ${activeModalMatch.userName}! They will be notified.`
      );

      setActiveModalMatch(null);
      setProposalNote("");
      setProposalDeliveryMethod("Online");
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "Failed to send the SkillSwap request."
      );
    } finally {
      setSendingRequest(false);
    }
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setSelectedCategory("All");
    setSelectedLocation("All Locations");
    setSelectedMethod("All Methods");
  };

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    selectedCategory !== "All" ||
    selectedLocation !== "All Locations" ||
    selectedMethod !== "All Methods";

  return (
    <div className="matches-page">
      <div className="matches-container">
        {/* Navigation Bar */}
        <div className="matches-nav-bar">
          <Link to="/my-skills" className="back-link">
            ← Manage My Skills
          </Link>

          <Link to="/skills" className="back-link">
            🔍 Browse All Skills
          </Link>
        </div>

        {/* Toast Alert */}
        {toastMessage && (
          <div className="action-toast">
            <span>🎉 {toastMessage}</span>

            <button
              className="close-toast-btn"
              onClick={() => setToastMessage(null)}
              aria-label="Close notification"
            >
              ✕
            </button>
          </div>
        )}

        {/* Page Header Card */}
        <div className="matches-header-card">
          <div className="header-text-group">
            <h1>Your Skill Matches</h1>
            <p>Find people whose skills complement yours.</p>
          </div>

          <div className="matches-count-badge">
            ✨ {filteredMatches.length} Compatible{" "}
            {filteredMatches.length === 1 ? "Match" : "Matches"} Found
          </div>
        </div>

        {/* Frontend Filters Box */}
        <div className="matches-filter-box">
          <div className="filter-controls-row">
            {/* Skill / Search Input */}
            <div className="filter-input-wrap">
              <label htmlFor="skill-search">Skill or Keyword</label>

              <input
                id="skill-search"
                type="text"
                className="filter-input"
                placeholder="Search Python, Plumbing, Design..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Category Filter */}
            <div className="filter-select-wrap">
              <label htmlFor="category-select">Category</label>

              <select
                id="category-select"
                className="filter-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="All">All Categories</option>

                {SKILL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Location Filter */}
            <div className="filter-select-wrap">
              <label htmlFor="location-select">Location</label>

              <select
                id="location-select"
                className="filter-select"
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            {/* Teaching Method */}
            <div className="filter-select-wrap">
              <label htmlFor="method-select">Teaching Method</label>

              <select
                id="method-select"
                className="filter-select"
                value={selectedMethod}
                onChange={(e) => setSelectedMethod(e.target.value)}
              >
                {TEACHING_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="filter-meta-bar">
              <span>
                Showing filtered matches ({filteredMatches.length} of{" "}
                {matches.length})
              </span>

              <button
                className="btn-reset-filters"
                onClick={handleResetFilters}
              >
                ✕ Reset Filters
              </button>
            </div>
          )}
        </div>

        {/* Loading / Error / Empty / Matches */}
        {loading ? (
          <div className="empty-matches-card">
            <div className="empty-matches-icon">⏳</div>

            <h3>Finding your skill matches...</h3>

            <p>Please wait while we find reciprocal skill matches.</p>
          </div>
        ) : error ? (
          <div className="empty-matches-card">
            <div className="empty-matches-icon">⚠️</div>

            <h3>Unable to load matches</h3>

            <p>{error}</p>
          </div>
        ) : filteredMatches.length === 0 ? (
          <div className="empty-matches-card">
            <div className="empty-matches-icon">🔍</div>

            <h3>No matches yet.</h3>

            <p>
              Add more teaching and learning skills to increase your chances of
              finding a SkillSwap partner.
            </p>

            <Link to="/my-skills" className="btn-manage-skills-empty">
              + Manage My Skills
            </Link>
          </div>
        ) : (
          <div className="matches-grid">
            {filteredMatches.map((match) => {
              const isRequested = sentRequestIds.has(match.id);

              const strengthBadgeClass =
                match.matchStrength === "Strong"
                  ? "badge-strong"
                  : match.matchStrength === "Great"
                  ? "badge-great"
                  : "badge-potential";

              const strengthEmoji =
                match.matchStrength === "Strong"
                  ? "🔥"
                  : match.matchStrength === "Great"
                  ? "✨"
                  : "⚡";

              return (
                <div
                  key={match.id}
                  className={`match-card card-${match.matchStrength.toLowerCase()}`}
                >
                  {/* Card Header */}
                  <div className="match-card-header">
                    <div className="match-user-info">
                      <div className="match-avatar">
                        {match.userAvatarInitials}
                      </div>

                      <div className="match-user-details">
                        <h3>{match.userName}</h3>

                        <div className="match-meta-line">
                          <span>📍 {match.location}</span>

                          <span>•</span>

                          <span>⭐ {match.rating.toFixed(1)} Rating</span>
                        </div>
                      </div>
                    </div>

                    <div className={`match-score-badge ${strengthBadgeClass}`}>
                      <span>
                        {strengthEmoji} {match.matchStrength} Match
                      </span>

                      <span className="score-percent">
                        {match.matchPercentage}%
                      </span>
                    </div>
                  </div>

                  {/* Reciprocal Skills Comparison */}
                  <div className="match-exchange-grid">
                    {/* Their Side */}
                    <div className="exchange-side-box">
                      <div className="exchange-side-title">
                        <span>👤 {match.userName}'s Skills</span>
                      </div>

                      <div className="skill-pill-item teach-pill">
                        <span className="skill-pill-label">
                          {match.userName} can teach:
                        </span>

                        <span className="skill-pill-name">
                          {match.theyCanTeach.icon} {match.theyCanTeach.name}
                        </span>
                      </div>

                      <div className="skill-pill-item learn-pill">
                        <span className="skill-pill-label">
                          {match.userName} wants to learn:
                        </span>

                        <span className="skill-pill-name">
                          {match.theyWantToLearn.icon}{" "}
                          {match.theyWantToLearn.name}
                        </span>
                      </div>
                    </div>

                    {/* Your Side */}
                    <div className="exchange-side-box">
                      <div className="exchange-side-title">
                        <span>🎯 Your Matching Skills</span>
                      </div>

                      <div className="skill-pill-item teach-pill">
                        <span className="skill-pill-label">You can teach:</span>

                        <span className="skill-pill-name">
                          {match.youCanTeach.icon} {match.youCanTeach.name}
                        </span>
                      </div>

                      <div className="skill-pill-item learn-pill">
                        <span className="skill-pill-label">You want:</span>

                        <span className="skill-pill-name">
                          {match.youWantToLearn.icon}{" "}
                          {match.youWantToLearn.name}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Why We Match */}
                  <div className="why-match-card">
                    <div className="why-match-title">
                      <span>💡</span> Why this is a match
                    </div>

                    <ul className="why-match-list">
                      {match.whyWeMatch.map((reason, idx) => (
                        <li key={idx}>
                          <span>✓</span> {reason}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action Buttons */}
                  <div className="match-card-actions">
                    <Link
                      to={`/users/${match.userId}`}
                      className="btn-view-profile"
                    >
                      👤 View Profile
                    </Link>

                    {isRequested ? (
                      <button className="btn-request-sent" disabled>
                        ✓ Request Sent
                      </button>
                    ) : (
                      <button
                        className="btn-request-swap"
                        onClick={() => handleOpenRequestModal(match)}
                      >
                        🤝 Request SkillSwap
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* SWAP PROPOSAL MODAL */}
        {activeModalMatch && (
          <div
            className="modal-backdrop"
            onClick={() => setActiveModalMatch(null)}
          >
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <div className="modal-head">
                <h3>🤝 Request SkillSwap with {activeModalMatch.userName}</h3>

                <button
                  className="modal-close-icon"
                  onClick={() => setActiveModalMatch(null)}
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSendRequest}>
                <div className="modal-body">
                  <p
                    style={{
                      margin: 0,
                      fontSize: "14px",
                      color: "#475569",
                    }}
                  >
                    Proposing exchange: You teach{" "}
                    <strong>{activeModalMatch.youCanTeach.name}</strong> in
                    return for learning{" "}
                    <strong>{activeModalMatch.theyCanTeach.name}</strong>.
                  </p>

                  <label htmlFor="proposal-delivery-method">
                    Preferred delivery method:
                  </label>

                  <select
                    id="proposal-delivery-method"
                    className="filter-select"
                    value={proposalDeliveryMethod}
                    onChange={(e) => setProposalDeliveryMethod(e.target.value)}
                    required
                  >
                    <option value="Online">Online</option>
                    <option value="InPerson">In Person</option>
                    <option value="Both">Both (Online & In Person)</option>
                  </select>

                  <label htmlFor="proposal-note-input">
                    Personal message to {activeModalMatch.userName}:
                  </label>

                  <textarea
                    id="proposal-note-input"
                    className="modal-textarea"
                    rows={4}
                    value={proposalNote}
                    onChange={(e) => setProposalNote(e.target.value)}
                    required
                  />
                </div>

                <div className="modal-foot">
                  <button
                    type="button"
                    className="btn-cancel"
                    onClick={() => setActiveModalMatch(null)}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn-send-modal"
                    disabled={sendingRequest}
                  >
                    {sendingRequest ? "Sending..." : "Send Proposal 🚀"}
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

export default MatchesPage;
