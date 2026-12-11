using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SkillSwap.Api.Data.Entities;

namespace SkillSwap.Api.Data.Configurations;

/// <summary>
/// Fluent API rules for UserSkill, one row per skill a user teaches or
/// wants to learn.
/// </summary>
public class UserSkillConfiguration : IEntityTypeConfiguration<UserSkill>
{
    public void Configure(EntityTypeBuilder<UserSkill> builder)
    {
        builder.HasKey(us => us.Id);
        builder.Property(us => us.SkillName).IsRequired().HasMaxLength(150);
        builder.Property(us => us.Availability).HasMaxLength(200);
        builder.Property(us => us.Description).HasMaxLength(1000);

        // Stored as strings (e.g. "Advanced", "Online") rather than
        // integers, so the raw database data stays human-readable when
        // someone's debugging directly in SQL Server.
        builder.Property(us => us.Proficiency).HasConversion<string>().HasMaxLength(20);
        builder.Property(us => us.DeliveryMethod).HasConversion<string>().HasMaxLength(20);

        // Required by the assignment: composite index on UserSkills to
        // support matching queries, e.g. "find everyone teaching under
        // Category X", which filters on exactly these two columns together.
        builder.HasIndex(us => new { us.CategoryId, us.IsTeaching });
    }
}
