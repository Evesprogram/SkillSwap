namespace SkillSwap.Api.Data.Enums;

/// <summary>
/// The lifecycle of a SwapRequest, from the moment one user proposes a
/// swap to its final outcome. Every value here has a matching entry in
/// NotificationType, so whichever state a swap moves into, the other
/// party gets notified about it.
/// </summary>
public enum SwapStatus
{
    /// <summary>Requester has sent the proposal, recipient hasn't responded yet.</summary>
    Proposed,
    /// <summary>Recipient agreed to the swap.</summary>
    Accepted,
    /// <summary>Recipient turned the proposal down.</summary>
    Declined,
    /// <summary>Either party called off an already-accepted swap before it was completed.</summary>
    Cancelled,
    /// <summary>Both sides finished the swap. This is what unlocks leaving a Review.</summary>
    Completed
}
