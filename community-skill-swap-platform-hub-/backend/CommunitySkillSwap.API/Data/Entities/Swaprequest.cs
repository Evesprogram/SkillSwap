using SkillSwap.Api.Data.Enums;

namespace SkillSwap.Api.Data.Entities;

/// <summary>
/// A proposal to swap one skill for another between two users. This is
/// the central table of the whole app: it links two Users and two
/// UserSkills together, and tracks the proposal through to acceptance,
/// decline, cancellation, or completion.
/// </summary>
public class SwapRequest
{
    public int Id { get; set; }

    /// <summary>The user who initiated the proposal.</summary>
    public int RequesterId { get; set; }
    public User Requester { get; set; } = null!;

    /// <summary>The user being asked to swap.</summary>
    public int RecipientId { get; set; }
    public User Recipient { get; set; } = null!;

    /// <summary>The skill the requester is offering to teach (or wants, depending on direction, this is decided by which side's UserSkill.IsTeaching is true).</summary>
    public int RequesterSkillId { get; set; }
    public UserSkill RequesterSkill { get; set; } = null!;

    /// <summary>The skill the recipient is offering in return.</summary>
    public int RecipientSkillId { get; set; }
    public UserSkill RecipientSkill { get; set; } = null!;

    public SwapStatus Status { get; set; } = SwapStatus.Proposed;

    /// <summary>The delivery method actually agreed for this swap. May differ from either UserSkill's default DeliveryMethod, since it's negotiated per swap.</summary>
    public DeliveryMethod DeliveryMethod { get; set; }

    /// <summary>Optional message the requester attaches when proposing the swap, shown to the recipient.</summary>
    public string? ProposalNote { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    /// <summary>Set only once Status moves to Completed. Null for every other status.</summary>
    public DateTime? CompletedAt { get; set; }

    /// <summary>Reviews left about this specific swap, usually one per participant, enforced at the database level by a unique (SwapId, ReviewerId) index in ReviewConfiguration.</summary>
    public ICollection<Review> Reviews { get; set; } = new List<Review>();
}
