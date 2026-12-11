using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SkillSwap.Api.Data;
using SkillSwap.Api.Models;

namespace SkillSwap.Api.Controllers;

[ApiController]
[Route("api/notifications")]
[Authorize]
public class NotificationsController : ControllerBase
{
    private readonly AppDbContext _db;

    public NotificationsController(AppDbContext db)
    {
        _db = db;
    }

    // ---------------------------------------------------------
    // GET: api/notifications
    // ---------------------------------------------------------
    // Returns notifications belonging only to the currently
    // authenticated user.
    //
    // Newest notifications are returned first.

    [HttpGet]
    public async Task<IActionResult> GetNotifications(
        CancellationToken ct)
    {
        var userId = GetCurrentUserId();

        if (userId is null)
            return Unauthorized();

        var notifications = await _db.Notifications
            .Where(x => x.UserId == userId.Value)
            .OrderByDescending(x => x.CreatedAt)
            .Select(x => new NotificationItemDto(
                x.Id,
                x.Type.ToString(),
                x.Title,
                x.Message,
                x.TargetRoute,
                x.IsRead,
                x.CreatedAt))
            .ToListAsync(ct);

        return Ok(notifications);
    }

// ---------------------------------------------------------
// GET: api/notifications/unread-count
// ---------------------------------------------------------
// Returns the number of unread notifications belonging to
// the currently authenticated user.
//
// This can be used by the frontend notification bell to show
// a badge such as "3".

[HttpGet("unread-count")]
public async Task<IActionResult> GetUnreadCount(
    CancellationToken ct)
{
    var userId = GetCurrentUserId();

    if (userId is null)
        return Unauthorized();

    var count = await _db.Notifications
        .CountAsync(
            x => x.UserId == userId.Value &&
                !x.IsRead,
            ct);

    return Ok(new
    {
        count
    });
}

// ---------------------------------------------------------
// PUT: api/notifications/{id}/read
// ---------------------------------------------------------
// Marks one notification as read.
//
// The notification must belong to the currently authenticated
// user. A user cannot mark another user's notification as read.

[HttpPut("{id:int}/read")]
public async Task<IActionResult> MarkAsRead(
    int id,
    CancellationToken ct)
{
    var userId = GetCurrentUserId();

    if (userId is null)
        return Unauthorized();

    var notification = await _db.Notifications
        .FirstOrDefaultAsync(
            x => x.Id == id &&
                 x.UserId == userId.Value,
            ct);

    if (notification is null)
        return NotFound(new
        {
            message = "Notification not found."
        });

    notification.IsRead = true;

    await _db.SaveChangesAsync(ct);

    return Ok(new
    {
        message = "Notification marked as read."
    });
}

// ---------------------------------------------------------
// PUT: api/notifications/read-all
// ---------------------------------------------------------
// Marks every unread notification belonging to the currently
// authenticated user as read.
//
// Only that user's notifications are modified.

[HttpPut("read-all")]
public async Task<IActionResult> MarkAllAsRead(
    CancellationToken ct)
{
    var userId = GetCurrentUserId();

    if (userId is null)
        return Unauthorized();

    var notifications = await _db.Notifications
        .Where(x => x.UserId == userId.Value &&
                    !x.IsRead)
        .ToListAsync(ct);

    foreach (var notification in notifications)
    {
        notification.IsRead = true;
    }

    await _db.SaveChangesAsync(ct);

    return Ok(new
    {
        message = "All notifications marked as read.",
        count = notifications.Count
    });
}

    // ---------------------------------------------------------
    // Get the authenticated user's ID from the JWT
    // ---------------------------------------------------------

    private int? GetCurrentUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier);

        if (claim is null)
            return null;

        return int.TryParse(
            claim.Value,
            out var userId)
            ? userId
            : null;
    }
}