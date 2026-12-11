using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SkillSwap.Api.Models;
using SkillSwap.Api.Services;

namespace SkillSwap.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/matches")]
public class MatchesController : ControllerBase
{
    private readonly MatchService _matches;

    public MatchesController(MatchService matches) => _matches = matches;

    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken ct)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();
        return Ok(await _matches.GetSwapMatchesAsync(userId.Value, ct));
    }

    [HttpGet("reciprocal")]
    public async Task<IActionResult> GetReciprocal(CancellationToken ct)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();
        return Ok(await _matches.GetReciprocalMatchesAsync(userId.Value, ct));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateMatchRequest request, CancellationToken ct)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var (match, error, status) = await _matches.CreateAsync(userId.Value, request, ct);
        if (error is not null) return StatusCode(status, new { message = error });
        return StatusCode(status, match);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateMatchRequest request, CancellationToken ct)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var (match, error, status) = await _matches.UpdateAsync(userId.Value, id, request.Status, ct);
        if (error is not null) return StatusCode(status, new { message = error });
        return Ok(match);
    }

    private int? GetUserId()
    {
        var raw = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(raw, out var id) ? id : null;
    }
}
