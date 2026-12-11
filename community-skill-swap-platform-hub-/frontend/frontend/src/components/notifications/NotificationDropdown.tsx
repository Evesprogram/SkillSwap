import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, token } from "../../api/client";
import type { NotificationItem } from "../../types";
import "./NotificationDropdown.css";

function formatNotificationTime(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString("en-ZA", {
      day: "numeric",
      month: "short",
    });
  } catch {
    return dateStr;
  }
}

function getNotificationIcon(type: string): string {
  switch (type) {
    case "SwapRequestReceived":
      return "🤝";
    case "SwapRequestAccepted":
      return "✓";
    case "SwapRequestDeclined":
      return "✕";
    case "SwapRequestCancelled":
      return "🚫";
    case "SwapCompleted":
      return "🎉";
    case "ReviewReceived":
      return "⭐";
    case "SystemAnnouncement":
      return "📢";
    default:
      return "🔔";
  }
}

export const NotificationDropdown: React.FC = () => {
  const navigate = useNavigate();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Initial load of notifications and unread count
  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      if (!token()) return;
      try {
        const [notifData, countData] = await Promise.all([
          api.getNotifications(),
          api.getUnreadNotificationCount(),
        ]);
        if (cancelled) return;
        setNotifications(notifData);
        setUnreadCount(countData.count);
      } catch (err) {
        if (cancelled) return;
        console.error("Failed to initialize notifications:", err);
      }
    };

    void init();

    return () => {
      cancelled = true;
    };
  }, []);

  // Handle outside clicks
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const toggleDropdown = async () => {
    const nextState = !isOpen;
    setIsOpen(nextState);

    if (nextState && token()) {
      try {
        setIsLoading(true);
        const [notifData, countData] = await Promise.all([
          api.getNotifications(),
          api.getUnreadNotificationCount(),
        ]);
        setNotifications(notifData);
        setUnreadCount(countData.count);
      } catch (err) {
        console.error("Failed to refresh notifications:", err);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleNotificationClick = async (notification: NotificationItem) => {
    if (!notification.isRead) {
      try {
        await api.markNotificationRead(notification.id);
        setNotifications((prev) =>
          prev.map((item) =>
            item.id === notification.id ? { ...item, isRead: true } : item
          )
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch (err) {
        console.error("Failed to mark notification as read:", err);
      }
    }

    setIsOpen(false);
    navigate(notification.targetRoute || "/swaps");
  };

  const handleMarkAllAsRead = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isLoading) return;

    try {
      setIsLoading(true);
      await api.markAllNotificationsRead();
      setNotifications((prev) =>
        prev.map((item) => ({ ...item, isRead: true }))
      );
      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark all notifications as read:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="notification-dropdown-wrapper" ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <button
        type="button"
        className={`notification-bell-btn ${isOpen ? "active" : ""}`}
        onClick={toggleDropdown}
        aria-label="Notifications"
        aria-expanded={isOpen}
      >
        <span className="bell-icon">🔔</span>

        {/* Unread Indicator Badge */}
        {unreadCount > 0 && (
          <span
            className="notification-badge"
            aria-label={`${unreadCount} unread notifications`}
          >
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="notification-menu" role="menu">
          {/* Header */}
          <div className="notification-header">
            <h3>Notifications</h3>
            {unreadCount > 0 && (
              <span className="unread-count-tag">{unreadCount} unread</span>
            )}
          </div>

          {/* Body */}
          {isLoading ? (
            <div className="notification-loading-state">
              <span className="spinner" />
              <span>Updating...</span>
            </div>
          ) : notifications.length === 0 ? (
            <div className="notification-empty-state">
              <div className="empty-icon">🎉</div>
              <p className="empty-text">You're all caught up 🎉</p>
              <p className="empty-subtext">
                No new notifications at this time.
              </p>
            </div>
          ) : (
            <div className="notification-list">
              {notifications.map((notif) => (
                <button
                  key={notif.id}
                  type="button"
                  className={`notification-item ${
                    notif.isRead ? "read" : "unread"
                  }`}
                  onClick={() => handleNotificationClick(notif)}
                >
                  <div className="notification-icon-wrap">
                    {getNotificationIcon(notif.type)}
                  </div>
                  <div className="notification-content">
                    <div className="notification-title-row">
                      <h4 className="notification-item-title">{notif.title}</h4>
                      {!notif.isRead && <span className="unread-dot" />}
                    </div>
                    <p className="notification-item-desc">{notif.message}</p>
                    <span className="notification-time">
                      {formatNotificationTime(notif.createdAt)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Footer Actions */}
          {notifications.length > 0 && (
            <div className="notification-footer">
              <button
                type="button"
                className="btn-mark-all-read"
                onClick={handleMarkAllAsRead}
                disabled={unreadCount === 0 || isLoading}
              >
                Mark All As Read
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
