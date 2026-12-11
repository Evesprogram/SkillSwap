using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SkillSwap.Api.Data.Entities;

namespace SkillSwap.Api.Data.Configurations;

/// <summary>
/// Fluent API rules for Review, ratings and comments left after a swap
/// completes.
/// </summary>
public class ReviewConfiguration : IEntityTypeConfiguration<Review>
{
    public void Configure(EntityTypeBuilder<Review> builder)
    {
        builder.HasKey(r => r.Id);
        builder.Property(r => r.Comment).HasMaxLength(1000);

        // A Review only exists in the context of its Swap, so deleting the
        // swap should delete its reviews too. This is a single path to
        // SwapRequests, so Cascade is fine here (unlike the User
        // relationships below).
        builder.HasOne(r => r.Swap)
            .WithMany(s => s.Reviews)
            .HasForeignKey(r => r.SwapId)
            .OnDelete(DeleteBehavior.Cascade);

        // Reviewer and Reviewee both point at Users, the same multiple
        // cascade path problem as SwapRequest above, so both use Restrict.
        builder.HasOne(r => r.Reviewer)
            .WithMany(u => u.ReviewsGiven)
            .HasForeignKey(r => r.ReviewerId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(r => r.Reviewee)
            .WithMany(u => u.ReviewsReceived)
            .HasForeignKey(r => r.RevieweeId)
            .OnDelete(DeleteBehavior.Restrict);

        // Required by the assignment: unique (SwapId, ReviewerId)
        // constraint, this is what actually enforces "one review per
        // person per swap" at the database level, rather than relying on
        // the API to remember to check.
        builder.HasIndex(r => new { r.SwapId, r.ReviewerId }).IsUnique();
    }
}