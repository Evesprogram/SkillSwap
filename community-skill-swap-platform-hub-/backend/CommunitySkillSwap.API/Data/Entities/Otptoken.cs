using SkillSwap.Api.Data.Enums;

namespace SkillSwap.Api.Data.Entities;

/// <summary>
/// A one-time code issued for either email verification or a password
/// reset (see OtpPurpose). Short-lived by design, ExpiresAt should be
/// checked by the API on every use, and IsUsed prevents a code being
/// replayed after it's already been redeemed once.
/// </summary>
public class OtpToken
{
    public int Id { get; set; }

    public int UserId { get; set; }
    public User User { get; set; } = null!;

    public string OtpCode { get; set; } = string.Empty;

    public OtpPurpose Purpose { get; set; }

    /// <summary>The API must reject this token once the current time passes this value.</summary>
    public DateTime ExpiresAt { get; set; }

    /// <summary>Set true the moment this code is successfully redeemed, so it can't be used a second time.</summary>
    public bool IsUsed { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}