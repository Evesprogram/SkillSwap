namespace SkillSwap.Api.Data.Entities;

/// <summary>
/// A rating and comment one participant leaves about the other after a
/// swap completes. Ratings are split into three specific dimensions plus
/// an overall score, rather than a single number, so profile pages can
/// show more useful, specific trust signals.
/// </summary>
public class Review
{
    public int Id { get; set; }

    public int SwapId { get; set; }
    public SwapRequest Swap { get; set; } = null!;

    /// <summary>The user writing this review.</summary>
    public int ReviewerId { get; set; }
    public User Reviewer { get; set; } = null!;

    /// <summary>The user being reviewed. This is who User.AverageRating gets recalculated for whenever a new review lands.</summary>
    public int RevieweeId { get; set; }
    public User Reviewee { get; set; } = null!;

    /// <summary>1-5 overall rating, shown most prominently on the reviewee's profile.</summary>
    public int OverallRating { get; set; }

    /// <summary>1-5, how knowledgeable the reviewee was in the skill they taught.</summary>
    public int SkillKnowledgeRating { get; set; }

    /// <summary>1-5, whether the reviewee showed up and followed through as agreed.</summary>
    public int ReliabilityRating { get; set; }

    /// <summary>1-5, how clearly and promptly the reviewee communicated.</summary>
    public int CommunicationRating { get; set; }

    /// <summary>Simple yes/no signal, would the reviewer swap with this person again.</summary>
    public bool WouldSwapAgain { get; set; }

    public string? Comment { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}