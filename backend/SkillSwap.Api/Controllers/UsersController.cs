using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SkillSwap.Api.Data;
using SkillSwap.Api.Models;

namespace SkillSwap.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/users")]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _db;
    public UsersController(AppDbContext db) => _db = db;

    [HttpGet("me")]
    public async Task<ActionResult<UserDto>> Me()
    {
        var id = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var user = await _db.Users.Include(x => x.Skills).FirstOrDefaultAsync(x => x.Id == id);
        if (user is null) return NotFound();

        var rating = await _db.Reviews.Where(x => x.ReviewedUserId == id)
            .Select(x => (double?)x.Rating).AverageAsync() ?? 0;

        return Ok(new UserDto(user.Id, user.Name, user.Email, user.Location, user.Bio, Math.Round(rating, 1)));
    }
}
