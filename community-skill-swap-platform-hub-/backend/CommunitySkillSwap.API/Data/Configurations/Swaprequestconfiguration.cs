using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SkillSwap.Api.Data.Entities;

namespace SkillSwap.Api.Data.Configurations;

/// <summary>
/// Fluent API rules for SwapRequest, the central table linking two users
/// and two of their skill listings together.
/// </summary>
public class SwapRequestConfiguration : IEntityTypeConfiguration<SwapRequest>
{
    public void Configure(EntityTypeBuilder<SwapRequest> builder)
    {
        builder.HasKey(s => s.Id);

        builder.Property(s => s.Status).HasConversion<string>().HasMaxLength(20);
        builder.Property(s => s.DeliveryMethod).HasConversion<string>().HasMaxLength(20);
        builder.Property(s => s.ProposalNote).HasMaxLength(1000);

        // Requester and Recipient both point at the Users table. SQL
        // Server refuses to create two cascading-delete paths to the same
        // table (it errors at migration time), so both are set to
        // Restrict instead: deleting a user with active swaps must be
        // handled deliberately by the API, not silently cascaded.
        builder.HasOne(s => s.Requester)
            .WithMany(u => u.SentSwapRequests)
            .HasForeignKey(s => s.RequesterId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(s => s.Recipient)
            .WithMany(u => u.ReceivedSwapRequests)
            .HasForeignKey(s => s.RecipientId)
            .OnDelete(DeleteBehavior.Restrict);

        // Same reasoning applies here: RequesterSkill and RecipientSkill
        // both point at UserSkills, so both use Restrict too.
        builder.HasOne(s => s.RequesterSkill)
            .WithMany(us => us.RequesterSkillSwaps)
            .HasForeignKey(s => s.RequesterSkillId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(s => s.RecipientSkill)
            .WithMany(us => us.RecipientSkillSwaps)
            .HasForeignKey(s => s.RecipientSkillId)
            .OnDelete(DeleteBehavior.Restrict);

        // Required by the assignment: participant/status index, backs
        // queries like "show me all of this user's Pending swaps" which
        // filter on exactly these three columns.
        builder.HasIndex(s => new { s.RequesterId, s.RecipientId, s.Status });
    }
}