using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SkillSwap.Api.Models;
using SkillSwap.Api.Services;

namespace SkillSwap.Api.Controllers;

[ApiController]
[Route("api/swaps")]
[Authorize]
public class SwapsController : ControllerBase
{
    private readonly SwapService _swapService;

    public SwapsController(SwapService swapService)
    {
        _swapService = swapService;
    }

    // POST: /api/swaps/propose
    [HttpPost("propose")]
    public async Task<IActionResult> ProposeSwap(
        [FromBody] ProposeSwapRequest request,
        CancellationToken ct)
    {
        var userId = GetCurrentUserId();

        if (userId is null)
            return Unauthorized();

        var result = await _swapService.ProposeSwapAsync(
            userId.Value,
            request,
            ct);

        if (result.Swap is null)
            return StatusCode(
                result.Status,
                new { message = result.Error });

        return StatusCode(result.Status, result.Swap);
    }


    // GET: /api/swaps/my-swaps
    [HttpGet("my-swaps")]
    public async Task<IActionResult> GetMySwaps(
        [FromQuery] string? status,
        CancellationToken ct)
    {
        var userId = GetCurrentUserId();

        if (userId is null)
            return Unauthorized();

        var swaps = await _swapService.GetMySwapsAsync(
            userId.Value,
            status,
            ct);

        return Ok(swaps);
    }


    // PUT: /api/swaps/{id}/status
    [HttpPut("{id:int}/status")]
    public async Task<IActionResult> UpdateStatus(
        int id,
        [FromBody] UpdateSwapStatusRequest request,
        CancellationToken ct)
    {
        var userId = GetCurrentUserId();

        if (userId is null)
            return Unauthorized();

        var result = await _swapService.UpdateStatusAsync(
            userId.Value,
            id,
            request.Status,
            ct);

        if (result.Swap is null)
            return StatusCode(
                result.Status,
                new { message = result.Error });

        return Ok(result.Swap);
    }


    // GET: /api/swaps/{id}/partner-contact
    [HttpGet("{id:int}/partner-contact")]
    public async Task<IActionResult> GetPartnerContact(
        int id,
        CancellationToken ct)
    {
        var userId = GetCurrentUserId();

        if (userId is null)
            return Unauthorized();

        var result = await _swapService.GetPartnerContactAsync(
            userId.Value,
            id,
            ct);

        if (result.Contact is null)
            return StatusCode(
                result.Status,
                new { message = result.Error });

        return Ok(result.Contact);
    }


    // ---------------------------------------------------------
    // Get authenticated user's ID from JWT
    // ---------------------------------------------------------

    private int? GetCurrentUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier);

        if (claim is null)
            return null;

        return int.TryParse(claim.Value, out var userId)
            ? userId
            : null;
    }
}