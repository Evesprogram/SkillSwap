namespace SkillSwap.Api.Data.Enums;

/// <summary>
/// How skilled a user says they are at a given skill they're teaching.
/// Stored as a string on UserSkill (see UserSkillConfiguration), not an
/// integer, so the database stays readable without needing to know the
/// enum's declaration order.
/// </summary>
public enum ProficiencyLevel
{
    Beginner,
    Intermediate,
    Advanced,
    Expert
}
