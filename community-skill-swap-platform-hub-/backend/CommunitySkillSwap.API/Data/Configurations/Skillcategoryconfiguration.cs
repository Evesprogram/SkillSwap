using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SkillSwap.Api.Data.Entities;

namespace SkillSwap.Api.Data.Configurations;

/// <summary>
/// Fluent API rules for SkillCategory, the 8 fixed categories seeded by
/// DbInitializer.
/// </summary>
public class SkillCategoryConfiguration : IEntityTypeConfiguration<SkillCategory>
{
    public void Configure(EntityTypeBuilder<SkillCategory> builder)
    {
        builder.HasKey(c => c.Id);
        builder.Property(c => c.Name).IsRequired().HasMaxLength(100);
        builder.Property(c => c.Icon).HasMaxLength(50);
        builder.Property(c => c.Description).HasMaxLength(500);

        // Required by the assignment: unique constraint on
        // SkillCategories.Name, stops the same category being seeded or
        // created twice.
        builder.HasIndex(c => c.Name).IsUnique();

        // Restrict rather than Cascade: deleting a category should not be
        // possible while UserSkills still reference it. The API should
        // require moving or removing those listings first, since silently
        // deleting someone's skill listings as a side effect of a category
        // change would be surprising and destructive.
        builder.HasMany(c => c.UserSkills)
            .WithOne(us => us.Category)
            .HasForeignKey(us => us.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
