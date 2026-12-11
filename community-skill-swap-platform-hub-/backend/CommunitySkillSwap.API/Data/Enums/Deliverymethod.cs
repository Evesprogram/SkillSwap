namespace SkillSwap.Api.Data.Enums;

/// <summary>
/// How a skill session happens. Used in two places: on UserSkill (the
/// method the teacher offers) and on SwapRequest (the method the two
/// parties actually agreed on for that specific swap, which may differ
/// from what the teacher originally listed).
/// </summary>
public enum DeliveryMethod
{
    Online,
    InPerson,
    Both
}
