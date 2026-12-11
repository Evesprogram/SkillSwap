using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SkillSwap.Api.Data.Entities;

namespace SkillSwap.Api.Data.Configurations;

/// <summary>
/// Fluent API rules for OtpToken, one-time codes for email verification
/// and password reset.
/// </summary>
public class OtpTokenConfiguration : IEntityTypeConfiguration<OtpToken>
{
    public void Configure(EntityTypeBuilder<OtpToken> builder)
    {
        builder.HasKey(o => o.Id);
        builder.Property(o => o.OtpCode).IsRequired().HasMaxLength(10);
        builder.Property(o => o.Purpose).HasConversion<string>().HasMaxLength(30);

        // Required by the assignment: OTP lookup index. Backs the exact
        // query the API runs when a user submits a code: find this user's
        // matching, not-yet-used token.
        builder.HasIndex(o => new { o.UserId, o.OtpCode, o.IsUsed });
    }
}
