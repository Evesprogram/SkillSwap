import React, { useEffect, useState } from "react";
import "./ContactPartnerModal.css";

export interface ContactPartnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  partnerName: string;
  partnerEmail?: string | null;
  partnerPhone?: string | null;
  currentUserName?: string;
  youTeach?: string;
  youLearn?: string;
}

export const ContactPartnerModal: React.FC<ContactPartnerModalProps> = ({
  isOpen,
  onClose,
  partnerName,
  partnerEmail,
  partnerPhone,
  currentUserName,
  youTeach,
  youLearn,
}) => {
  const [showEmailPreview, setShowEmailPreview] = useState(false);
  const [showWaPreview, setShowWaPreview] = useState(false);
  const [copiedType, setCopiedType] = useState<string | null>(null);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Extract first name for personalized greeting
  const partnerFirstName = partnerName.trim().split(" ")[0] || "Partner";
  const myName = currentUserName || "Community Member";

  const hasEmail = Boolean(partnerEmail && partnerEmail.trim().length > 0);
  const hasWhatsApp = Boolean(partnerPhone && partnerPhone.trim().length > 0);

  // Email Configuration
  const emailSubject = "SkillSwap SA: Skill Exchange";
  const emailBody = `Hi ${partnerFirstName},\n\nI'm ${myName}. We matched on SkillSwap SA\nand I'd like to arrange our skill exchange.\n\nRegards,\n${myName}`;
  const targetEmail = partnerEmail?.trim() || "";
  const mailtoLink = hasEmail
    ? `mailto:${encodeURIComponent(targetEmail)}?subject=${encodeURIComponent(
        emailSubject
      )}&body=${encodeURIComponent(emailBody)}`
    : "";

  // WhatsApp Configuration
  const waMessage = `Hi ${partnerFirstName}, I'm ${myName}. We matched on SkillSwap SA and I'd like to arrange our skill exchange.`;
  const displayPhone = partnerPhone?.trim() || "";
  const sanitizedPhone = displayPhone.replace(/[^\d]/g, "");
  const whatsappLink = hasWhatsApp
    ? `https://wa.me/${sanitizedPhone}?text=${encodeURIComponent(waMessage)}`
    : "";

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  return (
    <div
      className="contact-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-partner-modal-title"
    >
      <div className="contact-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="contact-modal-header">
          <div className="contact-header-title-group">
            <h2 id="contact-partner-modal-title">Contact {partnerFirstName}</h2>
            <p>Choose how you'd like to communicate.</p>
          </div>
          <button
            type="button"
            className="contact-modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div className="contact-modal-body">
          {/* Active SkillSwap Context Pill */}
          {youTeach && youLearn && (
            <div className="contact-swap-context">
              <span>🤝</span>
              <span>
                Active SkillSwap: <strong>{youTeach}</strong> ⇄{" "}
                <strong>{youLearn}</strong>
              </span>
            </div>
          )}

          {/* Contact Channels Options */}
          <div className="contact-channels-grid">
            {/* 1. Email Option */}
            {hasEmail && (
              <div className="contact-channel-card email-card">
                <div className="contact-channel-top">
                  <div className="contact-channel-info">
                    <div className="channel-icon-badge email-icon-badge">
                      📧
                    </div>
                    <div>
                      <div className="channel-name">Email</div>
                      <div className="channel-target">{targetEmail}</div>
                    </div>
                  </div>

                  <a
                    href={mailtoLink}
                    className="btn-contact-action btn-email-action"
                  >
                    📧 Email
                  </a>
                </div>

                {/* Collapsible Email Template Preview */}
                <div className="message-preview-details">
                  <button
                    type="button"
                    className="preview-toggle-btn"
                    onClick={() => setShowEmailPreview(!showEmailPreview)}
                  >
                    {showEmailPreview
                      ? "Hide pre-filled email"
                      : "View pre-filled email template ▾"}
                  </button>

                  {showEmailPreview && (
                    <div className="preview-content-box">
                      <button
                        type="button"
                        className="btn-copy-preview"
                        onClick={() => handleCopy(emailBody, "email")}
                      >
                        {copiedType === "email" ? "✓ Copied!" : "Copy"}
                      </button>
                      <strong>Subject:</strong> {emailSubject}
                      <br />
                      <br />
                      {emailBody}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. WhatsApp Option */}
            {hasWhatsApp && (
              <div className="contact-channel-card whatsapp-card">
                <div className="contact-channel-top">
                  <div className="contact-channel-info">
                    <div className="channel-icon-badge whatsapp-icon-badge">
                      💬
                    </div>
                    <div>
                      <div className="channel-name">WhatsApp</div>
                      <div className="channel-target">{displayPhone}</div>
                    </div>
                  </div>

                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-contact-action btn-whatsapp-action"
                  >
                    💬 WhatsApp
                  </a>
                </div>

                {/* Collapsible WhatsApp Template Preview */}
                <div className="message-preview-details">
                  <button
                    type="button"
                    className="preview-toggle-btn"
                    onClick={() => setShowWaPreview(!showWaPreview)}
                  >
                    {showWaPreview
                      ? "Hide pre-filled message"
                      : "View pre-filled WhatsApp message ▾"}
                  </button>

                  {showWaPreview && (
                    <div className="preview-content-box">
                      <button
                        type="button"
                        className="btn-copy-preview"
                        onClick={() => handleCopy(waMessage, "wa")}
                      >
                        {copiedType === "wa" ? "✓ Copied!" : "Copy"}
                      </button>
                      {waMessage}
                    </div>
                  )}
                </div>
              </div>
            )}

            {!hasEmail && !hasWhatsApp && (
              <div
                style={{
                  padding: "16px",
                  textAlign: "center",
                  color: "#64748b",
                  background: "#f8fafc",
                  borderRadius: "10px",
                }}
              >
                <p style={{ margin: 0, fontSize: "14px" }}>
                  This partner has not shared direct contact details in their
                  preferences.
                </p>
              </div>
            )}
          </div>

          {/* Privacy Notice */}
          <div className="contact-privacy-note">
            <span>🔒</span>
            <div>
              <strong>Privacy Notice:</strong> Contact details are only
              available for your accepted SkillSwap exchanges. They are never
              displayed on public profiles.
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="contact-modal-footer">
          <button type="button" className="btn-close-modal" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContactPartnerModal;