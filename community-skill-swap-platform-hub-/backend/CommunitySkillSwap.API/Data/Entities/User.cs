namespace SkillSwap.Api.Data.Entities;

/// <summary>
/// A registered account on the platform. This is the root entity almost
/// everything else hangs off, skills a user offers, swaps they're part of
/// (both as requester and recipient), reviews they've given and received,
/// notifications, and OTP tokens for verification/password reset.
/// </summary>
public class User
{
    public int Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;

    /// <summary>Unique across the platform, enforced by a unique index in UserConfiguration. Used as the login identifier.</summary>
    public string Email { get; set; } = string.Empty;

    /// <summary>Hashed password only. The API layer (Arabi's Auth endpoints) is responsible for hashing before this is ever written.</summary>
    public string PasswordHash { get; set; } = string.Empty;

    /// <summary>Province and City together back the location-based matching feature (see the composite index in UserConfiguration).</summary>
    public string? Province { get; set; }
    public string? City { get; set; }

    public string? Bio { get; set; }
    public string? WhatsAppNumber { get; set; }

    /// <summary>Whether this user is willing to be contacted by email for swap coordination. Defaults to true.</summary>
    public bool ContactByEmail { get; set; } = true;

    /// <summary>Whether this user is willing to be contacted over WhatsApp. Defaults to false, opt-in only.</summary>
    public bool ContactByWhatsApp { get; set; }

    /// <summary>Set true once the user completes the OTP email verification flow.</summary>
    public bool IsEmailVerified { get; set; }

    /// <summary>Denormalized average of all Reviews where this user is the Reviewee. Recalculated by the API whenever a new review is added, not computed on read, to keep profile pages fast.</summary>
    public double AverageRating { get; set; }

    /// <summary>Denormalized count of SwapRequests this user has completed, shown on their profile as a trust signal.</summary>
    public int CompletedSwapsCount { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties, how EF Core knows this user relates to rows in other tables.
    public ICollection<UserSkill> UserSkills { get; set; } = new List<UserSkill>();

    /// <summary>Swaps this user proposed to someone else.</summary>
    public ICollection<SwapRequest> SentSwapRequests { get; set; } = new List<SwapRequest>();

    /// <summary>Swaps someone else proposed to this user.</summary>
    public ICollection<SwapRequest> ReceivedSwapRequests { get; set; } = new List<SwapRequest>();

    /// <summary>Reviews this user wrote about someone else.</summary>
    public ICollection<Review> ReviewsGiven { get; set; } = new List<Review>();

    /// <summary>Reviews someone else wrote about this user.</summary>
    public ICollection<Review> ReviewsReceived { get; set; } = new List<Review>();

    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
    public ICollection<OtpToken> OtpTokens { get; set; } = new List<OtpToken>();
}
