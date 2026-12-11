using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SkillSwap.Api.Data;
using SkillSwap.Api.Models;

namespace SkillSwap.Api.Controllers;

[ApiController]
[Route("api/skills")]
public class SkillsController : ControllerBase
{
    private readonly AppDbContext _db;
    public SkillsController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<SkillDto>>> Search(
        [FromQuery] string? q,
        [FromQuery] string? category,
        [FromQuery] string? location,
        [FromQuery] bool teaching = true)
    {
        var query = _db.Skills
            .Include(x => x.User)
            .Where(x => x.IsTeaching == teaching)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(q))
            query = query.Where(x => x.Name.Contains(q));

        if (!string.IsNullOrWhiteSpace(category))
            query = query.Where(x => x.Category == category);

        if (!string.IsNullOrWhiteSpace(location))
            query = query.Where(x => x.User.Location.Contains(location));

        return Ok(await query.OrderBy(x => x.Name)
            .Select(x => new SkillDto(x.Id, x.Name, x.Category, x.IsTeaching, x.UserId, x.User.Name, x.User.Location))
            .ToListAsync());
    }

    [Authorize]
    [HttpPost]
    public async Task<ActionResult<SkillDto>> Create(CreateSkillDto dto)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var user = await _db.Users.FindAsync(userId);
        if (user is null) return Unauthorized();

        var skill = new Skill
        {
            Name = dto.Name.Trim(),
            Category = dto.Category.Trim(),
            IsTeaching = dto.IsTeaching,
            UserId = userId
        };

        _db.Skills.Add(skill);
        await _db.SaveChangesAsync();

        return Ok(new SkillDto(skill.Id, skill.Name, skill.Category, skill.IsTeaching, user.Id, user.Name, user.Location));
    }

    [Authorize]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var skill = await _db.Skills.FirstOrDefaultAsync(x => x.Id == id && x.UserId == userId);
        if (skill is null) return NotFound();

        _db.Skills.Remove(skill);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
