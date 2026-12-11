import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api, getUser } from "../api/client";
import type { ReviewSubmissionData } from "../components/reviews/ReviewModal";
import { ReviewModal } from "../components/reviews/ReviewModal";
import { ContactPartnerModal } from "../components/swaps/ContactPartnerModal";
import type { PartnerContact, SwapItem } from "../types";
import "./Swaps.css";

type SwapTab = "pending" | "active" | "completed";

const mapBackendSwap = (
  swap: {
    id: number;
    requesterId: number;
    requesterName: string;
    recipientId: number;
    recipientName: string;
    mySkillId: number;
    mySkill: string;
    theirSkillId: number;
    theirSkill: string;
    deliveryMethod: string;
    proposalNote?: string;
    status: string;
    createdAt: string;
    completedAt?: string;
    requesterLocation?: string;
    requesterRating?: number;
    recipientLocation?: string;
    recipientRating?: number;
    hasReviewed?: boolean;
    myRating?: number | null;
    myComment?: string | null;
    myReviewedAt?: string | null;
  },
  currentUserId: number
): SwapItem => {
  const isOutgoing = swap.requesterId === currentUserId;
  const partnerId = isOutgoing ? swap.recipientId : swap.requesterId;
  const partnerName = isOutgoing ? swap.recipientName : swap.requesterName;
  const partnerLocation = isOutgoing
    ? swap.recipientLocation
    : swap.requesterLocation;
  const partnerRating = isOutgoing
    ? swap.recipientRating
    : swap.requesterRating;

  return {
    id: swap.id,
    partnerId,
    partnerName,
    partnerAvatarInitials: partnerName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join(""),
    partnerLocation: partnerLocation || "Location not set",
    partnerRating: partnerRating ?? 0,

    youTeach: isOutgoing ? swap.mySkill : swap.theirSkill,

    youLearn: isOutgoing ? swap.theirSkill : swap.mySkill,

    direction: isOutgoing ? "outgoing" : "incoming",

    status:
      swap.status === "Proposed"
        ? "PENDING"
        : swap.status === "Accepted"
        ? "ACTIVE"
        : swap.status === "Completed"
        ? "COMPLETED"
        : swap.status === "Declined"
        ? "DECLINED"
        : "CANCELLED",

    deliveryMethod: swap.deliveryMethod,

    createdAt: new Date(swap.createdAt).toLocaleDateString("en-ZA", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),

    completedAt: swap.completedAt
      ? new Date(swap.completedAt).toLocaleDateString("en-ZA", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : undefined,

    note: swap.proposalNote,

    // Reviews you already wrote come back from the server
    ...(swap.hasReviewed && swap.myRating
      ? {
          review: {
            rating: swap.myRating,
            comment: swap.myComment ?? "",
            reviewedAt: swap.myReviewedAt
              ? new Date(swap.myReviewedAt).toLocaleDateString("en-ZA", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : "",
          },
        }
      : {}),
  };
};

export function SwapsPage() {
  const [swaps, setSwaps] = useState<SwapItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<SwapTab>("pending");

  // Toast Notification State
  const [toast, setToast] = useState<{
    type: "success" | "info" | "warning";
    message: string;
  } | null>(null);

  // Modals State
  const [viewingSwap, setViewingSwap] = useState<SwapItem | null>(null);
  const [contactingSwap, setContactingSwap] = useState<SwapItem | null>(null);
  const [partnerContact, setPartnerContact] = useState<PartnerContact | null>(
    null
  );
  const [contactLoading, setContactLoading] = useState(false);
  const [reviewingSwap, setReviewingSwap] = useState<SwapItem | null>(null);

  const showToast = useCallback(
    (type: "success" | "info" | "warning", message: string) => {
      setToast({ type, message });
      setTimeout(() => {
        setToast(null);
      }, 3800);
    },
    []
  );

  const loadSwaps = async () => {
    try {
      const currentUser = getUser();

      if (!currentUser) {
        setSwaps([]);
        return;
      }

      const data = await api.getMySwaps();
      const mappedSwaps: SwapItem[] = data.map((swap) =>
        mapBackendSwap(swap, currentUser.id)
      );

      setSwaps(mappedSwaps);
    } catch (error) {
      console.error("Failed to load swaps:", error);

      showToast(
        "warning",
        error instanceof Error
          ? error.message
          : "Failed to load your SkillSwaps."
      );
    }
  };

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const currentUser = getUser();

        if (!currentUser) {
          if (!cancelled) {
            setSwaps([]);
          }
          return;
        }

        const data = await api.getMySwaps();

        if (cancelled) return;

        const mappedSwaps: SwapItem[] = data.map((swap) =>
          mapBackendSwap(swap, currentUser.id)
        );

        setSwaps(mappedSwaps);
      } catch (error) {
        if (cancelled) return;

        console.error("Failed to load swaps:", error);

        showToast(
          "warning",
          error instanceof Error
            ? error.message
            : "Failed to load your SkillSwaps."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [showToast]);

  // Filtered by Tabs
  const pendingIncoming = useMemo(
    () =>
      swaps.filter((s) => s.status === "PENDING" && s.direction === "incoming"),
    [swaps]
  );

  const pendingOutgoing = useMemo(
    () =>
      swaps.filter((s) => s.status === "PENDING" && s.direction === "outgoing"),
    [swaps]
  );

  const activeSwaps = useMemo(
    () => swaps.filter((s) => s.status === "ACTIVE"),
    [swaps]
  );

  const completedSwaps = useMemo(
    () => swaps.filter((s) => s.status === "COMPLETED"),
    [swaps]
  );

  const pendingTotalCount = pendingIncoming.length + pendingOutgoing.length;

  // 1. Accept Incoming Request
  const handleAcceptRequest = async (swapId: number) => {
    try {
      setActionLoading(swapId);

      await api.updateSwapStatus(swapId, "Accepted");

      await loadSwaps();

      const item = swaps.find((s) => s.id === swapId);

      showToast(
        "success",
        `✓ Accepted SkillSwap with ${item?.partnerName || "partner"}!`
      );
    } catch (error) {
      console.error("Failed to accept swap:", error);

      showToast(
        "warning",
        error instanceof Error ? error.message : "Failed to accept the swap."
      );
    } finally {
      setActionLoading(null);
    }
  };

  // 2. Decline Incoming Request
  const handleDeclineRequest = async (swapId: number) => {
    try {
      setActionLoading(swapId);

      await api.updateSwapStatus(swapId, "Declined");

      await loadSwaps();

      showToast("info", "The SkillSwap request has been declined.");
    } catch (error) {
      console.error("Failed to decline swap:", error);

      showToast(
        "warning",
        error instanceof Error ? error.message : "Failed to decline the swap."
      );
    } finally {
      setActionLoading(null);
    }
  };

  // 3. Cancel Outgoing Request
  const handleCancelOutgoing = async (swapId: number) => {
    try {
      setActionLoading(swapId);

      await api.updateSwapStatus(swapId, "Cancelled");

      await loadSwaps();

      showToast("info", "Your SkillSwap request has been cancelled.");
    } catch (error) {
      console.error("Failed to cancel swap:", error);

      showToast(
        "warning",
        error instanceof Error ? error.message : "Failed to cancel the swap."
      );
    } finally {
      setActionLoading(null);
    }
  };

  // 4. Mark Swap as Completed
  const handleMarkCompleted = async (swapId: number) => {
    try {
      setActionLoading(swapId);

      await api.updateSwapStatus(swapId, "Completed");

      await loadSwaps();

      const item = swaps.find((s) => s.id === swapId);

      showToast(
        "success",
        `🎉 SkillSwap with ${
          item?.partnerName || "your partner"
        } marked as completed!`
      );
    } catch (error) {
      console.error("Failed to complete swap:", error);

      showToast(
        "warning",
        error instanceof Error ? error.message : "Failed to complete the swap."
      );
    } finally {
      setActionLoading(null);
    }
  };

  // 5. Open Contact Partner Modal
  const handleOpenContactModal = async (swap: SwapItem) => {
    if (contactLoading) return;

    try {
      setContactLoading(true);
      setPartnerContact(null);

      const contact = await api.getPartnerContact(swap.id);
      setPartnerContact(contact);
      setContactingSwap(swap);
    } catch (error) {
      console.error("Failed to load partner contact:", error);
      showToast(
        "warning",
        error instanceof Error
          ? error.message
          : "Failed to load partner contact details."
      );
    } finally {
      setContactLoading(false);
    }
  };

  // 6. Open Leave Review Modal
  const handleOpenReviewModal = (swap: SwapItem) => {
    setReviewingSwap(swap);
  };

  const handleSaveReview = async (reviewData: ReviewSubmissionData) => {
    if (!reviewingSwap) return;

    try {
      await api.submitReview(reviewingSwap.id, {
        overallRating: reviewData.overallRating,
        skillKnowledgeRating: reviewData.skillKnowledgeRating,
        reliabilityRating: reviewData.reliabilityRating,
        communicationRating: reviewData.communicationRating,
        wouldSwapAgain: reviewData.wouldSwapAgain,
        comment: reviewData.comment || null,
      });

      const todayStr = new Date().toLocaleDateString("en-ZA", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

      setSwaps((prev) =>
        prev.map((s) =>
          s.id === reviewingSwap.id
            ? {
                ...s,
                review: {
                  rating: reviewData.overallRating,
                  comment: reviewData.comment,
                  reviewedAt: todayStr,
                },
              }
            : s
        )
      );

      showToast(
        "success",
        `✓ Thank you! Your review for ${reviewingSwap.partnerName} has been submitted.`
      );
      setReviewingSwap(null);
    } catch (error) {
      console.error("Failed to submit review:", error);
      showToast(
        "warning",
        error instanceof Error ? error.message : "Failed to submit review."
      );
      throw error;
    }
  };

  return (
    <div className="swaps-page">
      <div className="swaps-container">
        {/* Navigation Bar */}
        <div className="swaps-nav-bar">
          <Link to="/dashboard" className="back-link">
            ← Back to Dashboard
          </Link>
          <Link to="/matches" className="back-link">
            ✨ View Skill Matches
          </Link>
        </div>

        {/* Action Toast Alert */}
        {toast && (
          <div className={`action-toast ${toast.type}`}>
            <span>{toast.message}</span>
            <button
              className="close-toast-btn"
              onClick={() => setToast(null)}
              aria-label="Close notification"
            >
              ✕
            </button>
          </div>
        )}

        {/* Page Header Card */}
        <div className="swaps-header-card">
          <div className="header-text-group">
            <h1>My SkillSwaps</h1>
            <p>
              Manage your incoming requests, active exchanges, and completed
              swaps.
            </p>
          </div>
        </div>

        {loading && (
          <div className="empty-swaps-card">
            <div className="empty-swaps-icon">⏳</div>
            <h3>Loading your SkillSwaps...</h3>
            <p>Please wait while we load your swap requests.</p>
          </div>
        )}

        {!loading && (
          <>
            {/* Tab Navigation Bar */}
            <div className="swaps-tab-bar">
              <button
                className={`swaps-tab-btn ${
                  activeTab === "pending" ? "active" : ""
                }`}
                onClick={() => setActiveTab("pending")}
              >
                <span>⏳ Pending</span>
                <span className="tab-badge">{pendingTotalCount}</span>
              </button>

              <button
                className={`swaps-tab-btn ${
                  activeTab === "active" ? "active" : ""
                }`}
                onClick={() => setActiveTab("active")}
              >
                <span>🔄 Active</span>
                <span className="tab-badge">{activeSwaps.length}</span>
              </button>

              <button
                className={`swaps-tab-btn ${
                  activeTab === "completed" ? "active" : ""
                }`}
                onClick={() => setActiveTab("completed")}
              >
                <span>✓ Completed</span>
                <span className="tab-badge">{completedSwaps.length}</span>
              </button>
            </div>

            {/* =========================================================
                TAB 1: PENDING (INCOMING & OUTGOING)
               ========================================================= */}
            {activeTab === "pending" && (
              <div>
                {pendingTotalCount === 0 ? (
                  <div className="empty-swaps-card">
                    <div className="empty-swaps-icon">⏳</div>
                    <h3>No pending SkillSwap requests.</h3>
                    <p>
                      Explore community skills or check your reciprocal matches
                      to propose a new exchange!
                    </p>
                    <Link to="/matches" className="btn-empty-matches">
                      ✨ Find Matches
                    </Link>
                  </div>
                ) : (
                  <>
                    {/* 1.1 Incoming Requests */}
                    {pendingIncoming.length > 0 && (
                      <div className="pending-section-block">
                        <div className="pending-section-title">
                          <span>📥 Incoming SkillSwap Requests</span>
                          <span className="status-pill status-PENDING">
                            {pendingIncoming.length} Awaiting Your Response
                          </span>
                        </div>

                        <div className="swaps-card-list">
                          {pendingIncoming.map((swap) => (
                            <div key={swap.id} className="swap-card">
                              <div className="swap-card-head">
                                <div className="swap-partner-profile">
                                  <div className="swap-avatar">
                                    {swap.partnerAvatarInitials}
                                  </div>
                                  <div className="swap-partner-text">
                                    <h3>{swap.partnerName}</h3>
                                    <div className="swap-partner-meta">
                                      <span>📍 {swap.partnerLocation}</span>
                                      <span>•</span>
                                      <span>
                                        ⭐ {swap.partnerRating.toFixed(1)}
                                      </span>
                                      <span>•</span>
                                      <span>📅 {swap.createdAt}</span>
                                    </div>
                                  </div>
                                </div>

                                <span className="status-pill status-PENDING">
                                  PENDING
                                </span>
                              </div>

                              {/* Skills Comparison */}
                              <div className="swap-skills-comparison">
                                <div className="swap-skill-box learn-side">
                                  <span className="swap-skill-label">
                                    {swap.partnerName} Can Teach:
                                  </span>
                                  <span className="swap-skill-name">
                                    🎓 {swap.youLearn}
                                  </span>
                                </div>

                                <div className="swap-exchange-icon">⇄</div>

                                <div className="swap-skill-box teach-side">
                                  <span className="swap-skill-label">
                                    {swap.partnerName} Wants to Learn:
                                  </span>
                                  <span className="swap-skill-name">
                                    💻 {swap.youTeach}
                                  </span>
                                </div>
                              </div>

                              {swap.note && (
                                <div className="swap-note-box">
                                  &ldquo;{swap.note}&rdquo;
                                </div>
                              )}

                              <div className="swap-card-actions">
                                <Link
                                  to={`/users/${swap.partnerId}`}
                                  className="btn-view-swap"
                                >
                                  👤 View Profile
                                </Link>
                                <button
                                  className="btn-decline"
                                  disabled={actionLoading === swap.id}
                                  onClick={() => handleDeclineRequest(swap.id)}
                                >
                                  {actionLoading === swap.id
                                    ? "Declining..."
                                    : "✕ Decline"}
                                </button>
                                <button
                                  className="btn-accept"
                                  disabled={actionLoading === swap.id}
                                  onClick={() => handleAcceptRequest(swap.id)}
                                >
                                  {actionLoading === swap.id
                                    ? "Accepting..."
                                    : "✓ Accept Request"}
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 1.2 Outgoing Requests */}
                    {pendingOutgoing.length > 0 && (
                      <div className="pending-section-block">
                        <div className="pending-section-title">
                          <span>📤 Outgoing SkillSwap Requests</span>
                          <span className="status-pill status-PENDING">
                            {pendingOutgoing.length} Sent
                          </span>
                        </div>

                        <div className="swaps-card-list">
                          {pendingOutgoing.map((swap) => (
                            <div key={swap.id} className="swap-card">
                              <div className="swap-card-head">
                                <div className="swap-partner-profile">
                                  <div className="swap-avatar">
                                    {swap.partnerAvatarInitials}
                                  </div>
                                  <div className="swap-partner-text">
                                    <h3>Request sent to: {swap.partnerName}</h3>
                                    <div className="swap-partner-meta">
                                      <span>📍 {swap.partnerLocation}</span>
                                      <span>•</span>
                                      <span>📅 Sent {swap.createdAt}</span>
                                    </div>
                                  </div>
                                </div>

                                <span className="status-pill status-PENDING">
                                  Waiting for response
                                </span>
                              </div>

                              {/* Skills Comparison */}
                              <div className="swap-skills-comparison">
                                <div className="swap-skill-box teach-side">
                                  <span className="swap-skill-label">
                                    You Teach:
                                  </span>
                                  <span className="swap-skill-name">
                                    💻 {swap.youTeach}
                                  </span>
                                </div>

                                <div className="swap-exchange-icon">⇄</div>

                                <div className="swap-skill-box learn-side">
                                  <span className="swap-skill-label">
                                    You Want:
                                  </span>
                                  <span className="swap-skill-name">
                                    🎓 {swap.youLearn}
                                  </span>
                                </div>
                              </div>

                              {swap.note && (
                                <div className="swap-note-box">
                                  <strong>Your proposal note:</strong> &ldquo;
                                  {swap.note}&rdquo;
                                </div>
                              )}

                              <div className="swap-card-actions">
                                <Link
                                  to={`/users/${swap.partnerId}`}
                                  className="btn-view-swap"
                                >
                                  👤 View Profile
                                </Link>
                                <button
                                  className="btn-cancel-request"
                                  disabled={actionLoading === swap.id}
                                  onClick={() => handleCancelOutgoing(swap.id)}
                                >
                                  {actionLoading === swap.id
                                    ? "Cancelling..."
                                    : "Cancel Request"}
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* =========================================================
                TAB 2: ACTIVE SWAPS
               ========================================================= */}
            {activeTab === "active" && (
              <div>
                {activeSwaps.length === 0 ? (
                  <div className="empty-swaps-card">
                    <div className="empty-swaps-icon">🔄</div>
                    <h3>No active SkillSwaps.</h3>
                    <p>
                      Find someone whose skills complement yours to begin
                      learning.
                    </p>
                    <Link to="/matches" className="btn-empty-matches">
                      ✨ Find Matches
                    </Link>
                  </div>
                ) : (
                  <div className="swaps-card-list">
                    {activeSwaps.map((swap) => (
                      <div key={swap.id} className="swap-card">
                        <div className="swap-card-head">
                          <div className="swap-partner-profile">
                            <div className="swap-avatar">
                              {swap.partnerAvatarInitials}
                            </div>
                            <div className="swap-partner-text">
                              <h3>
                                {swap.youTeach} ↔ {swap.youLearn}
                              </h3>
                              <div className="swap-partner-meta">
                                <span>
                                  Partner: <strong>{swap.partnerName}</strong>
                                </span>
                                <span>•</span>
                                <span>📍 {swap.partnerLocation}</span>
                                <span>•</span>
                                <span>🌐 Format: {swap.deliveryMethod}</span>
                              </div>
                            </div>
                          </div>

                          <span className="status-pill status-ACTIVE">
                            <span className="active-pulse-dot" /> ACTIVE
                          </span>
                        </div>

                        {/* Skills Breakdown */}
                        <div className="swap-skills-comparison">
                          <div className="swap-skill-box teach-side">
                            <span className="swap-skill-label">You Teach:</span>
                            <span className="swap-skill-name">
                              💻 {swap.youTeach}
                            </span>
                          </div>

                          <div className="swap-exchange-icon">⇄</div>

                          <div className="swap-skill-box learn-side">
                            <span className="swap-skill-label">You Learn:</span>
                            <span className="swap-skill-name">
                              🎓 {swap.youLearn}
                            </span>
                          </div>
                        </div>

                        {swap.note && (
                          <div className="swap-note-box">📌 {swap.note}</div>
                        )}

                        <div className="swap-card-actions">
                          <button
                            className="btn-view-swap"
                            onClick={() => setViewingSwap(swap)}
                          >
                            🔍 View Swap
                          </button>
                          <button
                            className="btn-contact"
                            disabled={contactLoading}
                            onClick={() => handleOpenContactModal(swap)}
                          >
                            💬 Contact Partner
                          </button>
                          <button
                            className="btn-complete"
                            disabled={actionLoading === swap.id}
                            onClick={() => handleMarkCompleted(swap.id)}
                          >
                            {actionLoading === swap.id
                              ? "Completing..."
                              : "✓ Mark Completed"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* =========================================================
                TAB 3: COMPLETED SWAPS
               ========================================================= */}
            {activeTab === "completed" && (
              <div>
                {completedSwaps.length === 0 ? (
                  <div className="empty-swaps-card">
                    <div className="empty-swaps-icon">🎉</div>
                    <h3>No completed SkillSwaps yet.</h3>
                    <p>
                      Complete your active exchanges to build your community
                      reputation and collect reviews!
                    </p>
                  </div>
                ) : (
                  <div className="swaps-card-list">
                    {completedSwaps.map((swap) => (
                      <div key={swap.id} className="swap-card">
                        <div className="swap-card-head">
                          <div className="swap-partner-profile">
                            <div className="swap-avatar">
                              {swap.partnerAvatarInitials}
                            </div>
                            <div className="swap-partner-text">
                              <h3>
                                {swap.youTeach} ↔ {swap.youLearn}
                              </h3>
                              <div className="swap-partner-meta">
                                <span>
                                  Partner: <strong>{swap.partnerName}</strong>
                                </span>
                                <span>•</span>
                                <span>
                                  Completed: <strong>{swap.completedAt}</strong>
                                </span>
                              </div>
                            </div>
                          </div>

                          <span className="status-pill status-COMPLETED">
                            ✓ COMPLETED
                          </span>
                        </div>

                        {/* Review Section */}
                        {swap.review && (
                          <div className="review-display-card">
                            <div className="review-display-head">
                              <span className="stars-row">
                                {"★".repeat(swap.review.rating)}
                                {"☆".repeat(5 - swap.review.rating)}
                              </span>
                              <span className="review-date">
                                Reviewed on {swap.review.reviewedAt}
                              </span>
                            </div>
                            {swap.review.comment && (
                              <p className="review-comment-p">
                                &ldquo;{swap.review.comment}&rdquo;
                              </p>
                            )}
                          </div>
                        )}

                        <div className="swap-card-actions">
                          <button
                            className="btn-contact"
                            disabled={contactLoading}
                            onClick={() => handleOpenContactModal(swap)}
                          >
                            💬 Contact Partner
                          </button>
                          {!swap.review && (
                            <button
                              className="btn-leave-review"
                              onClick={() => handleOpenReviewModal(swap)}
                            >
                              ⭐ Leave Review
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* =========================================================
            MODAL 1: VIEW SWAP DETAILS
           ========================================================= */}
        {viewingSwap && (
          <div className="modal-backdrop" onClick={() => setViewingSwap(null)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <div className="modal-head">
                <h3>🔍 SkillSwap Details</h3>
                <button
                  className="modal-close-icon"
                  onClick={() => setViewingSwap(null)}
                >
                  ✕
                </button>
              </div>
              <div className="modal-body">
                <div
                  style={{ display: "flex", gap: "12px", alignItems: "center" }}
                >
                  <div className="swap-avatar">
                    {viewingSwap.partnerAvatarInitials}
                  </div>
                  <div>
                    <h4
                      style={{ margin: 0, fontSize: "16px", color: "#0f172a" }}
                    >
                      {viewingSwap.partnerName}
                    </h4>
                    <span style={{ fontSize: "13px", color: "#64748b" }}>
                      📍 {viewingSwap.partnerLocation} • ⭐{" "}
                      {viewingSwap.partnerRating.toFixed(1)}
                    </span>
                  </div>
                </div>

                <div
                  className="swap-skills-comparison"
                  style={{ margin: "10px 0" }}
                >
                  <div className="swap-skill-box teach-side">
                    <span className="swap-skill-label">You Teach:</span>
                    <span className="swap-skill-name">
                      {viewingSwap.youTeach}
                    </span>
                  </div>
                  <div className="swap-exchange-icon">⇄</div>
                  <div className="swap-skill-box learn-side">
                    <span className="swap-skill-label">You Learn:</span>
                    <span className="swap-skill-name">
                      {viewingSwap.youLearn}
                    </span>
                  </div>
                </div>

                <p style={{ margin: 0, fontSize: "14px", color: "#475569" }}>
                  <strong>Delivery Format:</strong> {viewingSwap.deliveryMethod}
                </p>
                <p style={{ margin: 0, fontSize: "14px", color: "#475569" }}>
                  <strong>Exchange Started:</strong> {viewingSwap.createdAt}
                </p>
                {viewingSwap.note && (
                  <p style={{ margin: 0, fontSize: "14px", color: "#475569" }}>
                    <strong>Session Notes:</strong> {viewingSwap.note}
                  </p>
                )}
              </div>
              <div className="modal-foot">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setViewingSwap(null)}
                >
                  Close
                </button>
                <Link
                  to={`/users/${viewingSwap.partnerId}`}
                  className="btn-submit-modal"
                  style={{ textDecoration: "none" }}
                >
                  View Partner Profile →
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================
            MODAL 2: CONTACT PARTNER (REUSABLE COMPONENT)
           ========================================================= */}
        {contactingSwap && (
          <ContactPartnerModal
            isOpen={!!contactingSwap}
            onClose={() => {
              setContactingSwap(null);
              setPartnerContact(null);
            }}
            partnerName={
              partnerContact?.partnerName || contactingSwap.partnerName
            }
            partnerEmail={partnerContact?.email}
            partnerPhone={partnerContact?.whatsAppNumber}
            youTeach={contactingSwap.youTeach}
            youLearn={contactingSwap.youLearn}
            currentUserName={getUser()?.name}
          />
        )}

        {/* =========================================================
            MODAL 3: LEAVE REVIEW (REUSABLE COMPONENT)
           ========================================================= */}
        {reviewingSwap && (
          <ReviewModal
            isOpen={!!reviewingSwap}
            onClose={() => setReviewingSwap(null)}
            partnerName={reviewingSwap.partnerName}
            swapTitle={`${reviewingSwap.youTeach} ↔ ${reviewingSwap.youLearn}`}
            onSubmitReview={handleSaveReview}
          />
        )}
      </div>
    </div>
  );
}

export default SwapsPage;