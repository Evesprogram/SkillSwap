using SkillSwap.Api.Data.Enums;

namespace SkillSwap.Api.Data.Entities;

/// <summary>
/// One skill a specific user either teaches or wants to learn. This is
/// the row-per-listing model, not a shared skill catalog, so the same
/// skill name ("Web Development") can appear many times across different
/// users, each with their own proficiency, availability, and teach/learn
/// flag.
/// </summary>
public class UserSkill
{
    public int Id { get; set; }

    public int UserId { get; set; }
    public User User { get; set; } = null!;

    public int CategoryId { get; set; }
    public SkillCategory Category { get; set; } = null!;

    /// <summary>Free-text name of the actual skill, e.g. "Matric Maths Tutoring". Not restricted to a fixed list, only the Category is fixed.</summary>
    public string SkillName { get; set; } = string.Empty;

    public ProficiencyLevel Proficiency { get; set; }
    public DeliveryMethod DeliveryMethod { get; set; }

    /// <summary>Free-text description of when the user is available, e.g. "Weekday evenings".</summary>
    public string? Availability { get; set; }

    public string? Description { get; set; }

    /// <summary>True if the user is offering to teach this skill, false if they're listing it as something they want to learn.</summary>
    public bool IsTeaching { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    /// <summary>Swaps where this listing was the skill the requester offered.</summary>
    public ICollection<SwapRequest> RequesterSkillSwaps { get; set; } = new List<SwapRequest>();

    /// <summary>Swaps where this listing was the skill the recipient offered in return.</summary>
    public ICollection<SwapRequest> RecipientSkillSwaps { get; set; } = new List<SwapRequest>();
}
