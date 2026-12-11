using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SkillSwap.Api.Models;
using SkillSwap.Api.Services;

namespace SkillSwap.Api.Controllers;

[ApiController]
public class SkillsController : ControllerBase
{
    private readonly SkillService _skills;

    public SkillsController(SkillService skills) => _skills = skills;

    [HttpGet("api/skills/categories")]
    public IActionResult GetCategories() => Ok(_skills.GetCategories());

    [HttpGet("api/skills")]
    public async Task<IActionResult> List(
        [FromQuery] string? q,
        [FromQuery] string? name,
        [FromQuery] string? category,
        [FromQuery] string? location,
        [FromQuery] bool? teaching,
        [FromQuery] bool? isTeaching,
        CancellationToken ct)
    {
        var items = await _skills.ListAsync(q ?? name, category, location, teaching ?? isTeaching, ct);
        return Ok(items);
    }

    [HttpGet("api/skills/search")]
    public async Task<IActionResult> Search(
        [FromQuery] string? name,
        [FromQuery] string? category,
        [FromQuery] string? deliveryMethod,
        [FromQuery] string? location,
        [FromQuery] bool? isTeaching,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        CancellationToken ct = default)
    {
        var result = await _skills.SearchAsync(
            new SkillSearchQuery(name, category, deliveryMethod, location, isTeaching, page, pageSize), ct);
        return Ok(result);
    }

    [Authorize]
    [HttpPost("api/skills")]
    public async Task<IActionResult> CreateSimple([FromBody] CreateSkillSimpleRequest request, CancellationToken ct)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var (skill, error, status) = await _skills.CreateSimpleAsync(userId.Value, request, ct);
        if (error is not null) return StatusCode(status, new { message = error });
        return StatusCode(status, skill);
    }

    [Authorize]
    [HttpDelete("api/skills/{id:int}")]
    public async Task<IActionResult> DeleteSimple(int id, CancellationToken ct)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var (error, status) = await _skills.DeleteAsync(userId.Value, id, ct);
        if (error is not null) return StatusCode(status, new { message = error });
        return NoContent();
    }

    [Authorize]
    [HttpGet("api/user-skills/me")]
    public async Task<IActionResult> GetMine(CancellationToken ct)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();
        return Ok(await _skills.GetMySkillsAsync(userId.Value, ct));
    }

    [Authorize]
    [HttpPost("api/user-skills")]
    public async Task<IActionResult> Create([FromBody] CreateUserSkillRequest request, CancellationToken ct)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var (skill, error, status) = await _skills.CreateAsync(userId.Value, request, ct);
        if (error is not null) return StatusCode(status, new { message = error });
        return StatusCode(status, skill);
    }

    [Authorize]
    [HttpPut("api/user-skills/{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateUserSkillRequest request, CancellationToken ct)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var (skill, error, status) = await _skills.UpdateAsync(userId.Value, id, request, ct);
        if (error is not null) return StatusCode(status, new { message = error });
        return Ok(skill);
    }

    [Authorize]
    [HttpDelete("api/user-skills/{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        var userId = GetUserId();
        if (userId is null) return Unauthorized();

        var (error, status) = await _skills.DeleteAsync(userId.Value, id, ct);
        if (error is not null) return StatusCode(status, new { message = error });
        return NoContent();
    }

    private int? GetUserId()
    {
        var raw = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(raw, out var id) ? id : null;
    }
}
