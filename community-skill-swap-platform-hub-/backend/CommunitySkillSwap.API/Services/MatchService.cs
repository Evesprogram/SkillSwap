using Microsoft.EntityFrameworkCore;
using SkillSwap.Api.Data;
using SkillSwap.Api.Data.Entities;
using SkillSwap.Api.Data.Enums;
using SkillSwap.Api.Models;

namespace SkillSwap.Api.Services;

public class MatchService
{
    private static readonly HashSet<string> Statuses =
    new(StringComparer.OrdinalIgnoreCase)
    {
        "Proposed",
        "Accepted",
        "Declined",
        "Cancelled",
        "Completed"
    };

    private readonly AppDbContext _db;

    public MatchService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<SwapMatchDto>> GetSwapMatchesAsync(
        int userId,
        CancellationToken ct = default)
    {
        return await _db.SwapRequests
            .Include(x => x.RequesterSkill)
                .ThenInclude(x => x.Category)
            .Include(x => x.RecipientSkill)
                .ThenInclude(x => x.Category)
            .Include(x => x.Requester)
            .Include(x => x.Recipient)
            .Where(x => x.RequesterId == userId || x.RecipientId == userId)
            .OrderByDescending(x => x.Id)
            .Select(x => new SwapMatchDto(
                x.Id,
                x.RequesterSkill.SkillName,
                x.Status.ToString(),
                x.RequesterId,
                x.Requester.FirstName + " " + x.Requester.LastName,
                x.RecipientId,
                x.Recipient.FirstName + " " + x.Recipient.LastName))
            .ToListAsync(ct);
    }

    public async Task<(SwapMatchDto? Match, string? Error, int Status)> CreateAsync(
        int requesterId,
        CreateMatchRequest request,
        CancellationToken ct = default)
    {
        var skill = await _db.UserSkills
            .FirstOrDefaultAsync(x => x.Id == request.SkillId, ct);

        if (skill is null)
            return (null, "Skill not found.", 404);

        if (request.RecipientId == requesterId)
            return (null, "Cannot match with yourself.", 400);

        var recipientExists = await _db.Users
            .AnyAsync(x => x.Id == request.RecipientId, ct);

        if (!recipientExists)
            return (null, "Recipient not found.", 404);

        var entity = new SkillSwap.Api.Data.Entities.SwapRequest
        {
            RequesterSkillId = request.SkillId,
            RecipientSkillId = request.SkillId,
            RequesterId = requesterId,
            RecipientId = request.RecipientId,
            Status = SwapStatus.Proposed
        };

        _db.SwapRequests.Add(entity);

        await _db.SaveChangesAsync(ct);

        entity = await _db.SwapRequests
            .Include(x => x.RequesterSkill)
                .ThenInclude(x => x.Category)
            .Include(x => x.RecipientSkill)
                .ThenInclude(x => x.Category)
            .Include(x => x.Requester)
            .Include(x => x.Recipient)
            .FirstAsync(x => x.Id == entity.Id, ct);

        return (Map(entity), null, 201);
    }

    public async Task<(SwapMatchDto? Match, string? Error, int Status)> UpdateAsync(
    int userId,
    int id,
    string status,
    CancellationToken ct = default)
{
    if (!Enum.TryParse<SwapStatus>(
            status,
            true,
            out var newStatus))
    {
        return (null, "Invalid status.", 400);
    }

        var entity = await _db.SwapRequests
            .Include(x => x.RequesterSkill)
                .ThenInclude(x => x.Category)
            .Include(x => x.RecipientSkill)
                .ThenInclude(x => x.Category)
            .Include(x => x.Requester)
            .Include(x => x.Recipient)
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        if (entity is null)
            return (null, "Match not found.", 404);

        if (entity.RequesterId != userId &&
            entity.RecipientId != userId)
        {
            return (null, "Forbidden.", 403);
        }

        entity.Status = newStatus;

        await _db.SaveChangesAsync(ct);

        return (Map(entity), null, 200);
    }

    public async Task<IReadOnlyList<MatchDto>> GetReciprocalMatchesAsync(
        int userId,
        CancellationToken ct = default)
    {
        var me = await _db.Users
            .FirstOrDefaultAsync(x => x.Id == userId, ct);

        if (me is null)
            return Array.Empty<MatchDto>();

        var mySkills = await _db.UserSkills
            .Include(x => x.Category)
            .Where(x => x.UserId == userId)
            .ToListAsync(ct);

        var myTeach = mySkills
            .Where(x => x.IsTeaching)
            .ToList();

        var myLearn = mySkills
            .Where(x => !x.IsTeaching)
            .ToList();

        if (myTeach.Count == 0 || myLearn.Count == 0)
            return Array.Empty<MatchDto>();

        var myLearnNames = myLearn
            .Select(x => x.SkillName.Trim().ToLower())
            .ToHashSet();

        var candidates = await _db.UserSkills
            .Include(x => x.User)
            .Include(x => x.Category)
            .Where(x => x.UserId != userId)
            .ToListAsync(ct);

        var byUser = candidates.GroupBy(x => x.UserId);

        var results = new List<MatchDto>();

        foreach (var group in byUser)
        {
            var theirTeach = group
                .Where(x => x.IsTeaching)
                .ToList();

            var theirLearn = group
                .Where(x => !x.IsTeaching)
                .ToList();

            foreach (var theyTeach in theirTeach)
            {
                if (!myLearnNames.Contains(
                        theyTeach.SkillName.Trim().ToLower()))
                {
                    continue;
                }

                foreach (var iTeach in myTeach)
                {
                    var theyWantThis = theirLearn.Any(x =>
                        x.SkillName.Trim()
                            .Equals(
                                iTeach.SkillName.Trim(),
                                StringComparison.OrdinalIgnoreCase));

                    if (!theyWantThis)
                        continue;

                    var partner = theyTeach.User;

                    results.Add(new MatchDto(
    partner.Id,
    partner.FirstName + " " + partner.LastName,
    partner.City ?? "",
    partner.Province ?? "",
    theyTeach.SkillName,
    iTeach.SkillName,
    theyTeach.Category.Name,
    iTeach.Category.Name,
    LocationCompatibilityService.Calculate(
        me.City, me.Province,
        partner.City, partner.Province),
    theyTeach.Id,
    iTeach.Id,
    partner.AverageRating,
    theyTeach.DeliveryMethod.ToString()));
                }
            }
        }

        return results
            .GroupBy(x => new
            {
                x.MatchedUserId,
                x.SkillTheyTeach,
                x.SkillYouTeach
            })
            .Select(g => g.First())
            .OrderByDescending(x => x.LocationScore)
            .ThenBy(x => x.MatchedUserName)
            .ToList();
    }

    private static SwapMatchDto Map(
        SkillSwap.Api.Data.Entities.SwapRequest x)
    {
        return new SwapMatchDto(
            x.Id,
            x.RequesterSkill.SkillName,
            x.Status.ToString(),
            x.RequesterId,
            x.Requester.FirstName + " " + x.Requester.LastName,
            x.RecipientId,
            x.Recipient.FirstName + " " + x.Recipient.LastName);
    }
}