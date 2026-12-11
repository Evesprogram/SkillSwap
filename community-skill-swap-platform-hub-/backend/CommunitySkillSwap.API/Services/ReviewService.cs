using Microsoft.EntityFrameworkCore;
using SkillSwap.Api.Data;
using SkillSwap.Api.Data.Entities;
using SkillSwap.Api.Data.Enums;
using SkillSwap.Api.Models;

namespace SkillSwap.Api.Services;

public class ReviewService
{
    // Database access.
    private readonly AppDbContext _db;

    // Handles creation of notifications for users.
    private readonly NotificationService _notificationService;

    public ReviewService(
        AppDbContext db,
        NotificationService notificationService)
    {
        _db = db;
        _notificationService = notificationService;
    }

    public async Task<(ReviewItemDto? Review, string? Error, int Status)>
        SubmitReviewAsync(
            int reviewerId,
            int swapId,
            CreateReviewRequest request,
            CancellationToken ct = default)
    {
        // ---------------------------------------------------------
        // 1. Validate all ratings
        // ---------------------------------------------------------
        // Every rating must be between 1 and 5.
        // This prevents invalid rating values from entering the database.

        if (!IsValidRating(request.OverallRating) ||
            !IsValidRating(request.SkillKnowledgeRating) ||
            !IsValidRating(request.ReliabilityRating) ||
            !IsValidRating(request.CommunicationRating))
        {
            return (
                null,
                "All ratings must be between 1 and 5.",
                400);
        }

        // ---------------------------------------------------------
        // 2. Validate comment length
        // ---------------------------------------------------------
        // The comment is optional, but if supplied it cannot
        // exceed 1000 characters.

        if (!string.IsNullOrWhiteSpace(request.Comment) &&
            request.Comment.Length > 1000)
        {
            return (
                null,
                "Comment cannot exceed 1000 characters.",
                400);
        }

        // ---------------------------------------------------------
        // 3. Find the swap
        // ---------------------------------------------------------
        // We load both users because we need information about
        // the participants later in the review process.

        var swap = await _db.SwapRequests
            .Include(x => x.Requester)
            .Include(x => x.Recipient)
            .FirstOrDefaultAsync(
                x => x.Id == swapId,
                ct);

        // If the swap doesn't exist, return HTTP 404.

        if (swap is null)
        {
            return (
                null,
                "Swap not found.",
                404);
        }

        // ---------------------------------------------------------
        // 4. Verify that the reviewer is part of the swap
        // ---------------------------------------------------------
        // A user can only review someone if they participated
        // in that particular skill swap.

        if (swap.RequesterId != reviewerId &&
            swap.RecipientId != reviewerId)
        {
            return (
                null,
                "You are not a participant in this swap.",
                403);
        }

        // ---------------------------------------------------------
        // 5. Verify that the swap is completed
        // ---------------------------------------------------------
        // Reviews are only allowed after the actual skill swap
        // has been completed.

        if (swap.Status != SwapStatus.Completed)
        {
            return (
                null,
                "A review can only be submitted after the swap is completed.",
                400);
        }

        // ---------------------------------------------------------
        // 6. Determine who is being reviewed
        // ---------------------------------------------------------
        // If the reviewer is the requester, the recipient is the
        // reviewee.
        //
        // Otherwise, the requester is the reviewee.

        var revieweeId =
            swap.RequesterId == reviewerId
                ? swap.RecipientId
                : swap.RequesterId;

        // ---------------------------------------------------------
        // 7. Prevent duplicate reviews
        // ---------------------------------------------------------
        // Each participant can review the other participant only
        // once for the same swap.

        var alreadyReviewed = await _db.Reviews
            .AnyAsync(
                x => x.SwapId == swapId &&
                     x.ReviewerId == reviewerId,
                ct);

        if (alreadyReviewed)
        {
            return (
                null,
                "You have already reviewed this swap.",
                409);
        }

        // ---------------------------------------------------------
        // 8. Load the reviewer
        // ---------------------------------------------------------
        // The reviewer's name is needed for the notification and
        // the ReviewItemDto returned to the frontend.

        var reviewer = await _db.Users
            .FirstAsync(
                x => x.Id == reviewerId,
                ct);

        // ---------------------------------------------------------
        // 9. Create the review
        // ---------------------------------------------------------
        // The review stores the four individual ratings, the
        // "WouldSwapAgain" response, and the optional comment.

        var review = new Review
        {
            SwapId = swapId,
            ReviewerId = reviewerId,
            RevieweeId = revieweeId,

            OverallRating = request.OverallRating,
            SkillKnowledgeRating = request.SkillKnowledgeRating,
            ReliabilityRating = request.ReliabilityRating,
            CommunicationRating = request.CommunicationRating,

            WouldSwapAgain = request.WouldSwapAgain,
            Comment = request.Comment,

            CreatedAt = DateTime.UtcNow
        };

        // Add the review to Entity Framework's change tracker.

        _db.Reviews.Add(review);

        // Save the review to the database.

        await _db.SaveChangesAsync(ct);

        // ---------------------------------------------------------
        // 10. Notify the person who received the review
        // ---------------------------------------------------------
        // The reviewee receives a notification after the review
        // has successfully been saved.

        await _notificationService.CreateAsync(
            revieweeId,
            NotificationType.ReviewReceived,
            "New Review Received",
            $"{reviewer.FirstName} has left you a review.",
            $"/swaps/{swap.Id}",
            ct);

        // ---------------------------------------------------------
        // 11. Recalculate the reviewee's average rating
        // ---------------------------------------------------------
        // Get every review that this user has received.

        var reviews = await _db.Reviews
            .Where(x => x.RevieweeId == revieweeId)
            .ToListAsync(ct);

        // Each review score is calculated as the average of the
        // four individual ratings.

        var averageRating = reviews
            .Select(x =>
                (
                    x.OverallRating +
                    x.SkillKnowledgeRating +
                    x.ReliabilityRating +
                    x.CommunicationRating
                ) / 4.0)
            .DefaultIfEmpty(0)
            .Average();

        // Load the user whose rating needs to be updated.

        var reviewee = await _db.Users
            .FirstAsync(
                x => x.Id == revieweeId,
                ct);

        // Store the calculated average rounded to two decimal places.

        reviewee.AverageRating = Math.Round(
            averageRating,
            2);

        // Save the updated rating.

        await _db.SaveChangesAsync(ct);

        // ---------------------------------------------------------
        // 12. Return the created review
        // ---------------------------------------------------------
        // The DTO gives the frontend the information it needs
        // without exposing the database entity directly.

        return (
            new ReviewItemDto(
                review.Id,
                review.SwapId,
                review.ReviewerId,
                review.RevieweeId,

                reviewer.FirstName + " " +
                reviewer.LastName,

                reviewee.FirstName + " " +
                reviewee.LastName,

                review.OverallRating,
                review.SkillKnowledgeRating,
                review.ReliabilityRating,
                review.CommunicationRating,
                review.WouldSwapAgain,
                review.Comment,
                review.CreatedAt),
            null,
            201);
    }

    // -------------------------------------------------------------
    // Helper method for validating a rating
    // -------------------------------------------------------------
    // A valid rating must be from 1 through 5.

    private static bool IsValidRating(int rating)
    {
        return rating >= 1 && rating <= 5;
    }
}