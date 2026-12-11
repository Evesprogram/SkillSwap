using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SkillSwap.Api.Models;
using SkillSwap.Api.Services;

namespace SkillSwap.Api.Controllers;

[ApiController]
[Route("api/swaps/{swapId:int}/reviews")]
[Authorize]
public class ReviewsController : ControllerBase
{
    private readonly ReviewService _reviewService;

    public ReviewsController(ReviewService reviewService)
    {
        _reviewService = reviewService;
    }

    // POST: /api/swaps/{swapId}/reviews
    [HttpPost]
    public async Task<IActionResult> SubmitReview(
        int swapId,
        [FromBody] CreateReviewRequest request,
        CancellationToken ct)
    {
        var userId = GetCurrentUserId();

        if (userId is null)
            return Unauthorized();

        var result = await _reviewService.SubmitReviewAsync(
            userId.Value,
            swapId,
            request,
            ct);

        if (result.Review is null)
        {
            return StatusCode(
                result.Status,
                new { message = result.Error });
        }

        return StatusCode(
            result.Status,
            result.Review);
    }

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