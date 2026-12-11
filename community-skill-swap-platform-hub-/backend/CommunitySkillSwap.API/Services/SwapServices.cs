using Microsoft.EntityFrameworkCore;
using SkillSwap.Api.Data;
using SkillSwap.Api.Data.Entities;
using SkillSwap.Api.Data.Enums;
using SkillSwap.Api.Models;

namespace SkillSwap.Api.Services;

public class SwapService
{
    private readonly AppDbContext _db;
private readonly NotificationService _notificationService;

public SwapService(
    AppDbContext db,
    NotificationService notificationService)
{
    _db = db;
    _notificationService = notificationService;
}

    // ---------------------------------------------------------
    // 1. PROPOSE A SWAP
    // ---------------------------------------------------------

    public async Task<(SwapItemDto? Swap, string? Error, int Status)> ProposeSwapAsync(
    int requesterId,
    ProposeSwapRequest request,
    CancellationToken ct = default)
{
    // Prevent swapping with yourself
    if (requesterId == request.RecipientId)
    {
        return (null, "You cannot propose a swap with yourself.", 400);
    }

    // Check recipient exists
    var recipient = await _db.Users
        .FirstOrDefaultAsync(x => x.Id == request.RecipientId, ct);

    if (recipient is null)
    {
        return (null, "Recipient not found.", 404);
    }

    // Get requester
    var requester = await _db.Users
        .FirstOrDefaultAsync(x => x.Id == requesterId, ct);

    if (requester is null)
    {
        return (null, "Requester not found.", 404);
    }

    // Get requester's skill
    var mySkill = await _db.UserSkills
        .Include(x => x.Category)
        .FirstOrDefaultAsync(
            x => x.Id == request.MySkillId &&
                 x.UserId == requesterId,
            ct);

    if (mySkill is null)
    {
        return (null, "Your selected skill was not found.", 404);
    }

    // Get recipient's skill
    var theirSkill = await _db.UserSkills
        .Include(x => x.Category)
        .FirstOrDefaultAsync(
            x => x.Id == request.TheirSkillId &&
                 x.UserId == request.RecipientId,
            ct);

    if (theirSkill is null)
    {
        return (null, "The recipient's selected skill was not found.", 404);
    }

    // Validate delivery method
    if (!Enum.TryParse<SkillSwap.Api.Data.Enums.DeliveryMethod>(
            request.DeliveryMethod,
            true,
            out var deliveryMethod))
    {
        return (null, "Invalid delivery method.", 400);
    }

    // Prevent duplicate active proposals for the same skill pair
    var existingSwap = await _db.SwapRequests
        .AnyAsync(x =>
            x.RequesterId == requesterId &&
            x.RecipientId == request.RecipientId &&
            x.RequesterSkillId == request.MySkillId &&
            x.RecipientSkillId == request.TheirSkillId &&
            (x.Status == SwapStatus.Proposed ||
             x.Status == SwapStatus.Accepted),
            ct);

    if (existingSwap)
    {
        return (
            null,
            "A swap proposal for these skills already exists.",
            409);
    }

    // Create the swap
    var swap = new SkillSwap.Api.Data.Entities.SwapRequest
    {
        RequesterId = requesterId,
        RecipientId = request.RecipientId,

        RequesterSkillId = request.MySkillId,
        RecipientSkillId = request.TheirSkillId,

        DeliveryMethod = deliveryMethod,
        ProposalNote = request.ProposalNote,

        Status = SwapStatus.Proposed,
        CreatedAt = DateTime.UtcNow
    };

    _db.SwapRequests.Add(swap);

    await _db.SaveChangesAsync(ct);

    // Load the relationships needed for the response
    swap = await _db.SwapRequests
        .Include(x => x.Requester)
        .Include(x => x.Recipient)
        .Include(x => x.RequesterSkill)
        .Include(x => x.RecipientSkill)
        .FirstAsync(x => x.Id == swap.Id, ct);

    // Notify the recipient
    await _notificationService.CreateAsync(
        swap.RecipientId,
        NotificationType.SwapRequestReceived,
        "New Swap Request",
        $"{requester.FirstName} has sent you a skill swap request.",
        $"/swaps/{swap.Id}",
        ct);

    return (MapSwap(swap), null, 201);
}

    // ---------------------------------------------------------
    // 2. GET MY SWAPS
    // ---------------------------------------------------------

    public async Task<IReadOnlyList<SwapItemDto>> GetMySwapsAsync(
        int userId,
        string? status = null,
        CancellationToken ct = default)
    {
        var query = _db.SwapRequests
            .Include(x => x.Requester)
            .Include(x => x.Recipient)
            .Include(x => x.RequesterSkill)
            .Include(x => x.RecipientSkill)
            .Where(x =>
                x.RequesterId == userId ||
                x.RecipientId == userId);

        // Optional status filter
        if (!string.IsNullOrWhiteSpace(status))
        {
            if (!Enum.TryParse<SwapStatus>(
                    status,
                    true,
                    out var parsedStatus))
            {
                return Array.Empty<SwapItemDto>();
            }

            query = query.Where(x => x.Status == parsedStatus);
        }

        var swaps = await query
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync(ct);

        // Load the reviews written by the current user for these swaps,
        // so the frontend knows which swaps are already reviewed.
        var swapIds = swaps.Select(x => x.Id).ToList();

        var myReviews = await _db.Reviews
            .Where(r => r.ReviewerId == userId && swapIds.Contains(r.SwapId))
            .ToListAsync(ct);

        return swaps
            .Select(s => MapSwap(
                s,
                myReviews.FirstOrDefault(r => r.SwapId == s.Id)))
            .ToList();
    }


    // ---------------------------------------------------------
    // 3. UPDATE SWAP STATUS
    // ---------------------------------------------------------

    public async Task<(SwapItemDto? Swap, string? Error, int Status)> UpdateStatusAsync(
        int userId,
        int swapId,
        string newStatus,
        CancellationToken ct = default)
    {
        if (!Enum.TryParse<SwapStatus>(
                newStatus,
                true,
                out var requestedStatus))
        {
            return (null, "Invalid swap status.", 400);
        }

        var swap = await _db.SwapRequests
            .Include(x => x.Requester)
            .Include(x => x.Recipient)
            .Include(x => x.RequesterSkill)
            .Include(x => x.RecipientSkill)
            .FirstOrDefaultAsync(x => x.Id == swapId, ct);

        if (swap is null)
        {
            return (null, "Swap not found.", 404);
        }

        // Only participants can modify the swap
        if (swap.RequesterId != userId &&
            swap.RecipientId != userId)
        {
            return (null, "You are not a participant in this swap.", 403);
        }

        // -----------------------------------------------------
        // PROPOSED -> ACCEPTED
        // Only recipient may accept.
        // -----------------------------------------------------

        if (requestedStatus == SwapStatus.Accepted)
        {
            if (swap.RecipientId != userId)
            {
                return (
                    null,
                    "Only the recipient can accept a swap proposal.",
                    403);
            }

            if (swap.Status != SwapStatus.Proposed)
            {
                return (
                    null,
                    "Only a proposed swap can be accepted.",
                    400);
            }
        }

        // -----------------------------------------------------
        // PROPOSED -> DECLINED
        // Only recipient may decline.
        // -----------------------------------------------------

        if (requestedStatus == SwapStatus.Declined)
        {
            if (swap.RecipientId != userId)
            {
                return (
                    null,
                    "Only the recipient can decline a swap proposal.",
                    403);
            }

            if (swap.Status != SwapStatus.Proposed)
            {
                return (
                    null,
                    "Only a proposed swap can be declined.",
                    400);
            }
        }

        // -----------------------------------------------------
        // ACCEPTED -> COMPLETED
        // Either participant may mark it completed.
        // -----------------------------------------------------

        if (requestedStatus == SwapStatus.Completed)
        {
            if (swap.Status != SwapStatus.Accepted)
            {
                return (
                    null,
                    "Only an accepted swap can be completed.",
                    400);
            }

            swap.CompletedAt = DateTime.UtcNow;
        }

        // -----------------------------------------------------
        // CANCEL
        // Either participant may cancel an active swap.
        // -----------------------------------------------------

        if (requestedStatus == SwapStatus.Cancelled)
        {
            if (swap.Status != SwapStatus.Proposed &&
                swap.Status != SwapStatus.Accepted)
            {
                return (
                    null,
                    "Only a proposed or accepted swap can be cancelled.",
                    400);
            }
        }

        swap.Status = requestedStatus;

        await _db.SaveChangesAsync(ct);

if (requestedStatus == SwapStatus.Completed)
{
    await _notificationService.CreateAsync(
        swap.RequesterId,
        NotificationType.SwapCompleted,
        "Swap Completed",
        "Your skill swap has been completed.",
        $"/swaps/{swap.Id}",
        ct);

    await _notificationService.CreateAsync(
        swap.RecipientId,
        NotificationType.SwapCompleted,
        "Swap Completed",
        "Your skill swap has been completed.",
        $"/swaps/{swap.Id}",
        ct);
}

if (requestedStatus == SwapStatus.Accepted)
{
    await _notificationService.CreateAsync(
        swap.RequesterId,
        NotificationType.SwapRequestAccepted,
        "Swap Request Accepted",
        $"{swap.Recipient.FirstName} has accepted your skill swap request.",
        $"/swaps/{swap.Id}",
        ct);
}

if (requestedStatus == SwapStatus.Declined)
{
    await _notificationService.CreateAsync(
        swap.RequesterId,
        NotificationType.SwapRequestDeclined,
        "Swap Request Declined",
        $"{swap.Recipient.FirstName} has declined your skill swap request.",
        $"/swaps/{swap.Id}",
        ct);
}

if (requestedStatus == SwapStatus.Cancelled)
{
    var otherUserId =
        userId == swap.RequesterId
            ? swap.RecipientId
            : swap.RequesterId;

    var cancellingUser =
        userId == swap.RequesterId
            ? swap.Requester
            : swap.Recipient;

    await _notificationService.CreateAsync(
        otherUserId,
        NotificationType.SwapRequestCancelled,
        "Swap Request Cancelled",
        $"{cancellingUser.FirstName} has cancelled the skill swap request.",
        $"/swaps/{swap.Id}",
        ct);
}

return (MapSwap(swap), null, 200);
    }


    // ---------------------------------------------------------
    // 4. GET PARTNER CONTACT
    // ---------------------------------------------------------

    public async Task<(PartnerContactDto? Contact, string? Error, int Status)>
        GetPartnerContactAsync(
            int userId,
            int swapId,
            CancellationToken ct = default)
    {
        var swap = await _db.SwapRequests
            .Include(x => x.Requester)
            .Include(x => x.Recipient)
            .FirstOrDefaultAsync(x => x.Id == swapId, ct);

        if (swap is null)
        {
            return (null, "Swap not found.", 404);
        }

        // Only participants can access contact details
        if (swap.RequesterId != userId &&
            swap.RecipientId != userId)
        {
            return (
                null,
                "You are not a participant in this swap.",
                403);
        }

        // Contact information is only available after acceptance.
        if (swap.Status != SwapStatus.Accepted &&
            swap.Status != SwapStatus.Completed)
        {
            return (
                null,
                "Partner contact details are only available after the swap is accepted.",
                403);
        }

        SkillSwap.Api.Data.Entities.User partner;

        if (swap.RequesterId == userId)
        {
            partner = swap.Recipient;
        }
        else
        {
            partner = swap.Requester;
        }

        // Respect partner's contact preferences
        var email = partner.ContactByEmail
            ? partner.Email
            : string.Empty;

        var whatsApp = partner.ContactByWhatsApp
            ? partner.WhatsAppNumber
            : null;

        return (
            new PartnerContactDto(
                partner.FirstName + " " + partner.LastName,
                email,
                whatsApp),
            null,
            200);
    }


    // ---------------------------------------------------------
    // MAPPING
    // ---------------------------------------------------------

    private static string BuildLocation(SkillSwap.Api.Data.Entities.User user)
    {
        if (string.IsNullOrWhiteSpace(user.City))
            return user.Province ?? "";

        if (string.IsNullOrWhiteSpace(user.Province))
            return user.City;

        return $"{user.City}, {user.Province}";
    }

    private static SwapItemDto MapSwap(
        SkillSwap.Api.Data.Entities.SwapRequest swap,
        SkillSwap.Api.Data.Entities.Review? myReview = null)
    {
        string requesterName =
            swap.Requester.FirstName + " " +
            swap.Requester.LastName;

        string recipientName =
            swap.Recipient.FirstName + " " +
            swap.Recipient.LastName;

        return new SwapItemDto(
            swap.Id,

            swap.RequesterId,
            requesterName,

            swap.RecipientId,
            recipientName,

            swap.RequesterSkillId,
            swap.RequesterSkill.SkillName,

            swap.RecipientSkillId,
            swap.RecipientSkill.SkillName,

            swap.DeliveryMethod.ToString(),

            swap.ProposalNote,

            swap.Status.ToString(),

            swap.CreatedAt,
            swap.CompletedAt,

            BuildLocation(swap.Requester),
            swap.Requester.AverageRating,
            BuildLocation(swap.Recipient),
            swap.Recipient.AverageRating,

            myReview is not null,
            myReview?.OverallRating,
            myReview?.Comment,
            myReview?.CreatedAt);
    }
}