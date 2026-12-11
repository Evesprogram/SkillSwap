using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SkillSwap.Api.Data;
using SkillSwap.Api.Models;

namespace SkillSwap.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/matches")]
public class MatchesController : ControllerBase
{
    private readonly AppDbContext _db;
    public MatchesController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> Mine()
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var items = await _db.MatchRequests
            .Include(x => x.Requester)
            .Include(x => x.Recipient)
            .Include(x => x.Skill)
            .Where(x => x.RequesterId == userId || x.RecipientId == userId)
            .OrderByDescending(x => x.CreatedAt)
            .Select(x => new
            {
                x.Id,
                x.Status,
                x.CreatedAt,
                x.SkillId,
                Skill = x.Skill.Name,
                Requester = x.Requester.Name,
                Recipient = x.Recipient.Name,
                x.RequesterId,
                x.RecipientId
            }).ToListAsync();

        return Ok(items);
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateRequestDto dto)
    {
        var requesterId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var skill = await _db.Skills.Include(x => x.User).FirstOrDefaultAsync(x => x.Id == dto.SkillId);

        if (skill is null) return NotFound("Skill not found.");
        if (skill.UserId == requesterId) return BadRequest("You cannot request your own skill.");

        var duplicate = await _db.MatchRequests.AnyAsync(x =>
            x.RequesterId == requesterId && x.RecipientId == skill.UserId &&
            x.SkillId == dto.SkillId && x.Status == RequestStatus.Pending);

        if (duplicate) return Conflict("A pending request already exists.");

        var request = new MatchRequest
        {
            RequesterId = requesterId,
            RecipientId = skill.UserId,
            SkillId = skill.Id
        };

        _db.MatchRequests.Add(request);
        await _db.SaveChangesAsync();

        return Ok(new { message = "Skill request sent.", request.Id });
    }

    [HttpPatch("{id:int}")]
    public async Task<IActionResult> Update(int id, UpdateRequestDto dto)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var request = await _db.MatchRequests.FindAsync(id);
        if (request is null) return NotFound();

        if (request.RecipientId != userId && request.RequesterId != userId)
            return Forbid();

        if (dto.Status == RequestStatus.Accepted || dto.Status == RequestStatus.Declined)
        {
            if (request.RecipientId != userId)
                return Forbid();
        }

        if (dto.Status == RequestStatus.Completed)
        {
            if (request.RequesterId != userId && request.RecipientId != userId)
                return Forbid();
        }

        request.Status = dto.Status;
        await _db.SaveChangesAsync();
        return Ok(new { message = $"Request marked {dto.Status}." });
    }
}
