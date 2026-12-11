namespace SkillSwap.Api.Data.Enums;

/// <summary>
/// What a one-time code in OtpTokens is for. Keeping this as its own enum
/// (rather than, say, two separate boolean flags) means adding a third
/// OTP use case later (e.g. phone verification) is a one-line change.
/// </summary>
public enum OtpPurpose
{
    EmailVerification,
    PasswordReset
}
