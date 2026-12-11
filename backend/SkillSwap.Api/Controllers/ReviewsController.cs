using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SkillSwap.Api.Data;
using SkillSwap.Api.Models;

namespace SkillSwap.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/reviews")]
public class ReviewsController : ControllerBase
{
    private readonly AppDbContext _db;
    public ReviewsController(AppDbContext db) => _db = db;

    [HttpPost]
    public async Task<IActionResult> Create(ReviewDto dto)
    {
        var reviewerId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        if (dto.Rating < 1 || dto.Rating > 5)
            return BadRequest("Rating must be between 1 and 5.");

        var match = await _db.MatchRequests.FirstOrDefaultAsync(x => x.Id == dto.MatchRequestId);
        if (match is null || match.Status != RequestStatus.Completed)
            return BadRequest("The session must be completed before reviewing.");

        if (match.RequesterId != reviewerId && match.RecipientId != reviewerId)
            return Forbid();

        var reviewedUserId = match.RequesterId == reviewerId ? match.RecipientId : match.RequesterId;

        if (await _db.Reviews.AnyAsync(x => x.MatchRequestId == dto.MatchRequestId && x.ReviewerId == reviewerId))
            return Conflict("You already reviewed this session.");

        _db.Reviews.Add(new Review
        {
            MatchRequestId = dto.MatchRequestId,
            ReviewerId = reviewerId,
            ReviewedUserId = reviewedUserId,
            Rating = dto.Rating,
            Comment = dto.Comment.Trim()
        });

        await _db.SaveChangesAsync();
        return Ok(new { message = "Review submitted." });
    }
}
