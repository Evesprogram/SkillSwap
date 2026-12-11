namespace SkillSwap.Api.Data.Enums;

/// <summary>
/// Working default: the source assignment document references this enum
/// but the team hasn't confirmed exact values yet. This covers every
/// SwapStatus transition (Proposed, Accepted, Declined, Cancelled,
/// Completed) plus Reviews, so nothing in the swap lifecycle is left
/// without a notification.
///
/// Safe to build against now. Stored as a string on Notification (see
/// NotificationConfiguration), so Lutendo (who owns Notifications) can
/// rename or add values later without a breaking migration, existing
/// rows keep whatever string they were written with.
/// </summary>
public enum NotificationType
{
    /// <summary>Sent to the recipient when someone proposes a swap with them.</summary>
    SwapRequestReceived,
    /// <summary>Sent to the requester when their proposal is accepted.</summary>
    SwapRequestAccepted,
    /// <summary>Sent to the requester when their proposal is declined.</summary>
    SwapRequestDeclined,
    /// <summary>Sent to the other party when an accepted swap gets cancelled.</summary>
    SwapRequestCancelled,
    /// <summary>Sent to both parties once a swap is marked completed.</summary>
    SwapCompleted,
    /// <summary>Sent when someone leaves a review on a completed swap.</summary>
    ReviewReceived,
    /// <summary>Catch-all for platform-level announcements not tied to a specific swap.</summary>
    SystemAnnouncement
}
