using SkillSwap.Api.Data;
using SkillSwap.Api.Data.Entities;
using SkillSwap.Api.Data.Enums;

namespace SkillSwap.Api.Services;

public class NotificationService
{
    private readonly AppDbContext _db;

    public NotificationService(AppDbContext db)
    {
        _db = db;
    }

    public async Task CreateAsync(
        int userId,
        NotificationType type,
        string title,
        string message,
        string? targetRoute = null,
        CancellationToken ct = default)
    {
        var notification = new Notification
        {
            UserId = userId,
            Type = type,
            Title = title,
            Message = message,
            TargetRoute = targetRoute,
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };

        _db.Notifications.Add(notification);

        await _db.SaveChangesAsync(ct);
    }
}