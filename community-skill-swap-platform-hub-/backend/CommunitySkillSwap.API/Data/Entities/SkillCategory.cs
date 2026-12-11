namespace SkillSwap.Api.Data.Entities;

/// <summary>
/// One of the eight fixed top-level categories every UserSkill must belong
/// to (Technology & Coding, Trades & DIY, etc.). Seeded once at startup by
/// DbInitializer, not meant to be user-created.
/// </summary>
public class SkillCategory
{
    public int Id { get; set; }

    /// <summary>Unique across categories, enforced by a unique index in SkillCategoryConfiguration.</summary>
    public string Name { get; set; } = string.Empty;

    /// <summary>Emoji or icon identifier shown next to the category name in the UI.</summary>
    public string? Icon { get; set; }

    public string? Description { get; set; }

    /// <summary>Controls the order categories are shown in on the frontend (lowest first).</summary>
    public int DisplayOrder { get; set; }

    /// <summary>Every individual skill listing that falls under this category.</summary>
    public ICollection<UserSkill> UserSkills { get; set; } = new List<UserSkill>();
}
