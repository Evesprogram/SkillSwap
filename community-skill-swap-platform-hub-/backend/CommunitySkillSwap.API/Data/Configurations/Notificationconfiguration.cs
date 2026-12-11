using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SkillSwap.Api.Data.Entities;

namespace SkillSwap.Api.Data.Configurations;

/// <summary>
/// Fluent API rules for Notification.
/// </summary>
public class NotificationConfiguration : IEntityTypeConfiguration<Notification>
{
    public void Configure(EntityTypeBuilder<Notification> builder)
    {
        builder.HasKey(n => n.Id);

        // Stored as a string so the NotificationType enum (still a
        // working default, see its own comments) can be extended later
        // without a breaking migration.
        builder.Property(n => n.Type).HasConversion<string>().HasMaxLength(30);

        builder.Property(n => n.Title).IsRequired().HasMaxLength(150);
        builder.Property(n => n.Message).IsRequired().HasMaxLength(500);
        builder.Property(n => n.TargetRoute).HasMaxLength(200);

        // Required by the assignment: user/unread index, backs the
        // notification bell's "how many unread does this user have"
        // query, which filters on exactly these two columns.
        builder.HasIndex(n => new { n.UserId, n.IsRead });
    }
}
