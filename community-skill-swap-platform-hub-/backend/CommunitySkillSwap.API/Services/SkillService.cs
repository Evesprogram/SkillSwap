using Microsoft.EntityFrameworkCore;
using SkillSwap.Api.Data;
using SkillSwap.Api.Data.Entities;
using DataProficiencyLevel = SkillSwap.Api.Data.Enums.ProficiencyLevel;
using DataDeliveryMethod = SkillSwap.Api.Data.Enums.DeliveryMethod;
using SkillSwap.Api.Models;

namespace SkillSwap.Api.Services;

public class SkillService
{
    private readonly AppDbContext _db;

    public SkillService(AppDbContext db)
    {
        _db = db;
    }

    private static readonly HashSet<string> Categories =
        new(StringComparer.OrdinalIgnoreCase)
        {
            "Technology & Coding",
            "Languages & Communication",
            "Trades & DIY",
            "Creative & Arts",
            "Business & Marketing",
            "Health, Fitness & Wellness",
            "Cooking & Culinary",
            "Academic & Tutoring"
        };

    public IReadOnlyList<SkillCategoryDto> GetCategories()
    {
        return _db.SkillCategories
            .OrderBy(x => x.DisplayOrder)
            .Select(x => new SkillCategoryDto(x.Id, x.Name))
            .ToList();
    }

    public async Task<IReadOnlyList<SkillListItemDto>> ListAsync(
        string? q,
        string? category,
        string? location,
        bool? isTeaching,
        CancellationToken ct = default)
    {
        var query = _db.UserSkills
            .Include(x => x.User)
            .Include(x => x.Category)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(q))
        {
            query = query.Where(x =>
                x.SkillName.Contains(q) ||
                x.Category.Name.Contains(q));
        }

        if (!string.IsNullOrWhiteSpace(category))
        {
            query = query.Where(x => x.Category.Name == category);
        }

        if (!string.IsNullOrWhiteSpace(location))
        {
            query = query.Where(x =>
                x.User.City != null &&
                x.User.City.Contains(location) ||
                x.User.Province != null &&
                x.User.Province.Contains(location));
        }

        if (isTeaching.HasValue)
        {
            query = query.Where(x => x.IsTeaching == isTeaching.Value);
        }

        return await query
            .OrderBy(x => x.SkillName)
            .Select(x => new SkillListItemDto(
                x.Id,
                x.SkillName,
                x.Category.Name,
                x.IsTeaching,
                x.UserId,
                x.User.FirstName + " " + x.User.LastName,
                (x.User.City ?? "") + ", " + (x.User.Province ?? "")))
            .ToListAsync(ct);
    }

    public async Task<PagedResult<SkillDirectoryItemDto>> SearchAsync(
        SkillSearchQuery query,
        CancellationToken ct = default)
    {
        var page = query.Page < 1 ? 1 : query.Page;
        var pageSize = query.PageSize is < 1 or > 50 ? 10 : query.PageSize;

        var q = _db.UserSkills
            .Include(x => x.User)
            .Include(x => x.Category)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(query.Name))
        {
            q = q.Where(x => x.SkillName.Contains(query.Name));
        }

        if (!string.IsNullOrWhiteSpace(query.Category))
        {
            q = q.Where(x => x.Category.Name == query.Category);
        }

        if (!string.IsNullOrWhiteSpace(query.DeliveryMethod) &&
    Enum.TryParse<DataDeliveryMethod>(
        query.DeliveryMethod,
        true,
        out var deliveryMethod))
{
    q = q.Where(x => x.DeliveryMethod == deliveryMethod);
}

        if (!string.IsNullOrWhiteSpace(query.Location))
        {
            q = q.Where(x =>
                (x.User.City != null && x.User.City.Contains(query.Location)) ||
                (x.User.Province != null && x.User.Province.Contains(query.Location)));
        }

        if (query.IsTeaching.HasValue)
        {
            q = q.Where(x => x.IsTeaching == query.IsTeaching.Value);
        }

        var total = await q.CountAsync(ct);

        var items = await q
            .OrderBy(x => x.SkillName)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(x => new SkillDirectoryItemDto(
                x.Id,
                x.SkillName,
                x.Category.Name,
                x.IsTeaching,
                x.Proficiency.ToString(),
                x.DeliveryMethod.ToString(),
                x.Availability ?? "",
                x.Description ?? "",
                x.UserId,
                x.User.FirstName + " " + x.User.LastName,
                x.User.City ?? "",
                x.User.Province ?? ""))
            .ToListAsync(ct);

        return new PagedResult<SkillDirectoryItemDto>(
            items,
            page,
            pageSize,
            total);
    }

    public async Task<IReadOnlyList<UserSkillDto>> GetMySkillsAsync(
        int userId,
        CancellationToken ct = default)
    {
        return await _db.UserSkills
            .Include(x => x.Category)
            .Where(x => x.UserId == userId)
            .OrderBy(x => x.SkillName)
            .Select(x => new UserSkillDto(
                x.Id,
                x.SkillName,
                x.Category.Name,
                x.IsTeaching,
                x.Proficiency.ToString(),
                x.DeliveryMethod.ToString(),
                x.Availability ?? "",
                x.Description ?? ""))
            .ToListAsync(ct);
    }

    public async Task<(UserSkillDto? Skill, string? Error, int Status)> CreateAsync(
        int userId,
        CreateUserSkillRequest request,
        CancellationToken ct = default)
    {
        var validationError = Validate(request);

        if (validationError is not null)
            return (null, validationError, 400);

        var category = await ResolveCategoryAsync(request.Category, ct);

        if (category is null)
            return (null, "Invalid category.", 400);

        if (!Enum.TryParse<DataProficiencyLevel>(
                request.Proficiency,
                true,
                out var proficiency))
        {
            return (null, "Invalid proficiency.", 400);
        }

        if (!Enum.TryParse<DataDeliveryMethod>(
                request.DeliveryMethod,
                true,
                out var deliveryMethod))
        {
            return (null, "Invalid delivery method.", 400);
        }

        var name = request.SkillName.Trim();

        var duplicate = await _db.UserSkills.AnyAsync(x =>
            x.UserId == userId &&
            x.SkillName.ToLower() == name.ToLower() &&
            x.IsTeaching == request.IsTeaching,
            ct);

        if (duplicate)
            return (null, "Duplicate skill entry.", 409);

        var entity = new SkillSwap.Api.Data.Entities.UserSkill
        {
            UserId = userId,
            CategoryId = category.Id,
            SkillName = name,
            IsTeaching = request.IsTeaching,
            Proficiency = proficiency,
            DeliveryMethod = deliveryMethod,
            Availability = request.Availability?.Trim(),
            Description = request.Description?.Trim()
        };

        _db.UserSkills.Add(entity);

        await _db.SaveChangesAsync(ct);

        entity.Category = category;

        return (Map(entity), null, 201);
    }

    public async Task<(UserSkillDto? Skill, string? Error, int Status)> CreateSimpleAsync(
        int userId,
        CreateSkillSimpleRequest request,
        CancellationToken ct = default)
    {
        return await CreateAsync(
            userId,
            new CreateUserSkillRequest(
                request.Name,
                request.Category,
                request.IsTeaching,
                nameof(DataProficiencyLevel.Intermediate),
                nameof(DataDeliveryMethod.Both),
                "Flexible",
                request.Name),
            ct);
    }

    public async Task<(UserSkillDto? Skill, string? Error, int Status)> UpdateAsync(
        int userId,
        int id,
        UpdateUserSkillRequest request,
        CancellationToken ct = default)
    {
        var entity = await _db.UserSkills
            .Include(x => x.Category)
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        if (entity is null)
            return (null, "Skill not found.", 404);

        if (entity.UserId != userId)
            return (null, "Forbidden.", 403);

        var validationError = Validate(request);

        if (validationError is not null)
            return (null, validationError, 400);

        var category = await ResolveCategoryAsync(request.Category, ct);

        if (category is null)
            return (null, "Invalid category.", 400);

        if (!Enum.TryParse<DataProficiencyLevel>(
                request.Proficiency,
                true,
                out var proficiency))
        {
            return (null, "Invalid proficiency.", 400);
        }

        if (!Enum.TryParse<DataDeliveryMethod>(
                request.DeliveryMethod,
                true,
                out var deliveryMethod))
        {
            return (null, "Invalid delivery method.", 400);
        }

        var name = request.SkillName.Trim();

        var duplicate = await _db.UserSkills.AnyAsync(x =>
            x.Id != id &&
            x.UserId == userId &&
            x.SkillName.ToLower() == name.ToLower() &&
            x.IsTeaching == request.IsTeaching,
            ct);

        if (duplicate)
            return (null, "Duplicate skill entry.", 409);

        entity.CategoryId = category.Id;
        entity.Category = category;
        entity.SkillName = name;
        entity.IsTeaching = request.IsTeaching;
        entity.Proficiency = proficiency;
        entity.DeliveryMethod = deliveryMethod;
        entity.Availability = request.Availability?.Trim();
        entity.Description = request.Description?.Trim();

        await _db.SaveChangesAsync(ct);

        return (Map(entity), null, 200);
    }

    public async Task<(string? Error, int Status)> DeleteAsync(
        int userId,
        int id,
        CancellationToken ct = default)
    {
        var entity = await _db.UserSkills
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        if (entity is null)
            return ("Skill not found.", 404);

        if (entity.UserId != userId)
            return ("Forbidden.", 403);

        _db.UserSkills.Remove(entity);

        await _db.SaveChangesAsync(ct);

        return (null, 204);
    }

    private async Task<SkillSwap.Api.Data.Entities.SkillCategory?> ResolveCategoryAsync(
    string categoryName,
    CancellationToken ct)
{
    if (string.IsNullOrWhiteSpace(categoryName))
        return null;

    return await _db.SkillCategories
        .FirstOrDefaultAsync(
            x => x.Name == categoryName.Trim(),
            ct);
}

    private static string? Validate(
        CreateUserSkillRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.SkillName))
            return "Skill name is required.";

        if (string.IsNullOrWhiteSpace(request.Category) ||
            !Categories.Contains(request.Category.Trim()))
            return "Category is invalid.";

        if (string.IsNullOrWhiteSpace(request.Proficiency) ||
            !Enum.TryParse<DataProficiencyLevel>(
                request.Proficiency,
                true,
                out _))
            return "Proficiency is invalid.";

        if (string.IsNullOrWhiteSpace(request.DeliveryMethod) ||
            !Enum.TryParse<DataDeliveryMethod>(
                request.DeliveryMethod,
                true,
                out _))
            return "Delivery method is invalid.";

        if (string.IsNullOrWhiteSpace(request.Availability))
            return "Availability is required.";

        if (string.IsNullOrWhiteSpace(request.Description))
            return "Description is required.";

        return null;
    }

    private static string? Validate(
        UpdateUserSkillRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.SkillName))
            return "Skill name is required.";

        if (string.IsNullOrWhiteSpace(request.Category) ||
            !Categories.Contains(request.Category.Trim()))
            return "Category is invalid.";

        if (string.IsNullOrWhiteSpace(request.Proficiency) ||
            !Enum.TryParse<DataProficiencyLevel>(
                request.Proficiency,
                true,
                out _))
            return "Proficiency is invalid.";

        if (string.IsNullOrWhiteSpace(request.DeliveryMethod) ||
            !Enum.TryParse<DataDeliveryMethod>(
                request.DeliveryMethod,
                true,
                out _))
            return "Delivery method is invalid.";

        if (string.IsNullOrWhiteSpace(request.Availability))
            return "Availability is required.";

        if (string.IsNullOrWhiteSpace(request.Description))
            return "Description is required.";

        return null;
    }

    private static UserSkillDto Map(SkillSwap.Api.Data.Entities.UserSkill x)
{
    return new UserSkillDto(
        x.Id,
        x.SkillName,
        x.Category.Name,
        x.IsTeaching,
        x.Proficiency.ToString(),
        x.DeliveryMethod.ToString(),
        x.Availability ?? "",
        x.Description ?? "");
}
}