using SkillSwap.Api.Data.Enums;

namespace SkillSwap.Api.Data.Entities;

/// <summary>
/// A single notification shown to one user, e.g. "Your swap request was
/// accepted". Deliberately kept generic (Title/Message/TargetRoute)
/// rather than linked directly to a SwapRequest or Review row, so this
/// same table can hold any kind of notification the app ever needs,
/// without a schema change.
/// </summary>
public class Notification
{
    public int Id { get; set; }

    public int UserId { get; set; }
    public User User { get; set; } = null!;

    /// <summary>Which kind of event triggered this notification, drives which icon/styling the frontend shows.</summary>
    public NotificationType Type { get; set; }

    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;

    /// <summary>Frontend route to navigate to when this notification is clicked, e.g. "/swaps/42". Kept as a plain string rather than a foreign key so one table serves every notification type.</summary>
    public string? TargetRoute { get; set; }

    public bool IsRead { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
