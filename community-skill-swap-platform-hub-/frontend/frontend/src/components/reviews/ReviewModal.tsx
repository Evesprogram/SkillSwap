import React, { useCallback, useEffect, useState } from "react";
import "./ReviewModal.css";

export interface ReviewSubmissionData {
  overallRating: number;
  skillKnowledgeRating: number;
  reliabilityRating: number;
  communicationRating: number;
  wouldSwapAgain: boolean;
  comment: string;
}

export interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  partnerName: string;
  swapTitle?: string;
  onSubmitReview?: (reviewData: ReviewSubmissionData) => void;
}

interface StarPickerProps {
  label: string;
  rating: number;
  onSelectRating: (val: number) => void;
}

const StarPicker: React.FC<StarPickerProps> = ({
  label,
  rating,
  onSelectRating,
}) => {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const activeValue = hoverRating !== null ? hoverRating : rating;

  return (
    <div className="rating-category-row">
      <span className="rating-category-label">{label}</span>

      <div className="star-rating-row">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={`interactive-star-btn ${
              star <= activeValue
                ? hoverRating !== null
                  ? "star-highlighted"
                  : "star-active"
                : ""
            }`}
            onClick={() => onSelectRating(star)}
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(null)}
            aria-label={`Rate ${star} star${star > 1 ? "s" : ""} for ${label}`}
          >
            {star <= activeValue ? "★" : "☆"}
          </button>
        ))}
        {rating > 0 && <span className="rating-score-badge">{rating}/5</span>}
      </div>
    </div>
  );
};

export const ReviewModal: React.FC<ReviewModalProps> = ({
  isOpen,
  onClose,
  partnerName,
  swapTitle,
  onSubmitReview,
}) => {
  const [overallRating, setOverallRating] = useState<number>(5);
  const [skillKnowledgeRating, setSkillKnowledgeRating] = useState<number>(5);
  const [reliabilityRating, setReliabilityRating] = useState<number>(5);
  const [communicationRating, setCommunicationRating] = useState<number>(5);
  const [wouldSwapAgain, setWouldSwapAgain] = useState<boolean>(true);
  const [comment, setComment] = useState<string>("");

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resetForm = useCallback(() => {
    setOverallRating(5);
    setSkillKnowledgeRating(5);
    setReliabilityRating(5);
    setCommunicationRating(5);
    setWouldSwapAgain(true);
    setComment("");
    setIsSubmitting(false);
    setIsSubmitted(false);
    setErrorMessage(null);
  }, []);

  const handleClose = useCallback(() => {
    if (isSubmitting) return;
    resetForm();
    onClose();
  }, [isSubmitting, resetForm, onClose]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isSubmitting) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, handleClose]);

  if (!isOpen) return null;

  const partnerFirstName = partnerName.trim().split(" ")[0] || "partner";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (
      overallRating < 1 ||
      skillKnowledgeRating < 1 ||
      reliabilityRating < 1 ||
      communicationRating < 1
    ) {
      setErrorMessage("Please provide a star rating for each category.");
      return;
    }

    const reviewPayload: ReviewSubmissionData = {
      overallRating,
      skillKnowledgeRating,
      reliabilityRating,
      communicationRating,
      wouldSwapAgain,
      comment: comment.trim(),
    };

    try {
      setIsSubmitting(true);
      if (onSubmitReview) {
        await onSubmitReview(reviewPayload);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to submit review."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="review-modal-backdrop"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
    >
      <div className="review-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Success View */}
        {isSubmitted ? (
          <div className="review-success-card">
            <div className="review-success-bubble">✓</div>
            <h2>Review submitted</h2>
            <p>Thank you for helping build a trusted SkillSwap community.</p>
            <button
              type="button"
              className="btn-review-submit"
              onClick={handleClose}
              style={{ minWidth: "120px", justifyContent: "center" }}
            >
              Done
            </button>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="review-modal-header">
              <div className="review-header-text">
                <h2 id="review-modal-title">
                  Rate your SkillSwap with {partnerFirstName}
                </h2>
                {swapTitle && <p>Exchange: {swapTitle}</p>}
              </div>
              <button
                type="button"
                className="review-modal-close-btn"
                onClick={handleClose}
                disabled={isSubmitting}
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSubmit}>
              <div className="review-modal-body">
                {errorMessage && (
                  <div className="review-error-banner">{errorMessage}</div>
                )}

                {/* Star Ratings Group */}
                <div className="rating-categories-list">
                  <StarPicker
                    label="Overall Experience"
                    rating={overallRating}
                    onSelectRating={setOverallRating}
                  />

                  <StarPicker
                    label="Skill Knowledge"
                    rating={skillKnowledgeRating}
                    onSelectRating={setSkillKnowledgeRating}
                  />

                  <StarPicker
                    label="Reliability"
                    rating={reliabilityRating}
                    onSelectRating={setReliabilityRating}
                  />

                  <StarPicker
                    label="Communication"
                    rating={communicationRating}
                    onSelectRating={setCommunicationRating}
                  />
                </div>

                {/* Would Swap Again Selection */}
                <div className="would-swap-box">
                  <label className="would-swap-label">
                    Would you swap with this person again?
                  </label>
                  <div className="would-swap-options">
                    <label
                      className={`radio-option-card ${
                        wouldSwapAgain ? "selected" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="wouldSwapAgain"
                        checked={wouldSwapAgain === true}
                        onChange={() => setWouldSwapAgain(true)}
                      />
                      <span>✓ Yes</span>
                    </label>

                    <label
                      className={`radio-option-card ${
                        !wouldSwapAgain ? "selected" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="wouldSwapAgain"
                        checked={wouldSwapAgain === false}
                        onChange={() => setWouldSwapAgain(false)}
                      />
                      <span>✕ No</span>
                    </label>
                  </div>
                </div>

                {/* Comment Textarea */}
                <div className="review-comment-group">
                  <label
                    htmlFor="review-comment-input"
                    className="review-comment-label"
                  >
                    Comment
                  </label>
                  <textarea
                    id="review-comment-input"
                    className="review-comment-textarea"
                    placeholder="Share your experience, what you learned, or how the session went..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="review-modal-footer">
                <button
                  type="button"
                  className="btn-review-cancel"
                  onClick={handleClose}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-review-submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Submitting Review..." : "Submit Review"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default ReviewModal;
