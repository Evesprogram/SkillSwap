using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SkillSwap.Api.Data.Entities;

namespace SkillSwap.Api.Data.Configurations;

/// <summary>
/// Fluent API rules for User. Applied automatically by
/// AppDbContext via ApplyConfigurationsFromAssembly,
/// nothing here needs to be registered manually elsewhere.
/// </summary>
public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.HasKey(u => u.Id);

        builder.Property(u => u.FirstName).IsRequired().HasMaxLength(100);
        builder.Property(u => u.LastName).IsRequired().HasMaxLength(100);
        builder.Property(u => u.Email).IsRequired().HasMaxLength(255);
        builder.Property(u => u.PasswordHash).IsRequired();
        builder.Property(u => u.Province).HasMaxLength(100);
        builder.Property(u => u.City).HasMaxLength(100);
        builder.Property(u => u.WhatsAppNumber).HasMaxLength(20);
        builder.Property(u => u.Bio).HasMaxLength(1000);

        // Required by the assignment: unique constraint on Users.Email.
        // Also what stops two accounts registering with the same address.
        builder.HasIndex(u => u.Email).IsUnique();

        // Required by the assignment: location index to support
        // province/city-based matching (finding nearby swap partners).
        builder.HasIndex(u => new { u.Province, u.City });

        // Deleting a user should clean up everything that only makes sense
        // in the context of that user, their own skill listings,
        // notifications, and OTP tokens all cascade-delete with them.
        builder.HasMany(u => u.UserSkills)
            .WithOne(us => us.User)
            .HasForeignKey(us => us.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(u => u.Notifications)
            .WithOne(n => n.User)
            .HasForeignKey(n => n.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(u => u.OtpTokens)
            .WithOne(o => o.User)
            .HasForeignKey(o => o.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        // Note: SwapRequests and Reviews also reference Users (twice each,
        // as requester/recipient and reviewer/reviewee), but those
        // relationships are configured in SwapRequestConfiguration and
        // ReviewConfiguration instead, using Restrict rather than Cascade.
        // See the comments there for why.
    }
}
