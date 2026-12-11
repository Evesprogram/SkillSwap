using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SkillSwap.Api.Data;
using SkillSwap.Api.Models;

namespace SkillSwap.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/profile")]
public class ProfileController : ControllerBase
{
    private readonly AppDbContext _db;

    public ProfileController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet("me")]
    public async Task<IActionResult> Me(CancellationToken ct)
    {
        var raw = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!int.TryParse(raw, out var userId))
            return Unauthorized();

        var user = await _db.Users
            .FirstOrDefaultAsync(x => x.Id == userId, ct);

        if (user is null)
            return Unauthorized();

        var fullName =
            $"{user.FirstName} {user.LastName}".Trim();

        var location = string.IsNullOrWhiteSpace(user.City)
            ? user.Province ?? ""
            : string.IsNullOrWhiteSpace(user.Province)
                ? user.City
                : $"{user.City}, {user.Province}";

        return Ok(new UserDto(
            user.Id,
            fullName,
            user.Email,
            location,
            user.Bio ?? "",
            user.AverageRating));
    }

    [HttpPut("me")]
    public async Task<IActionResult> UpdateMe(
        [FromBody] UpdateProfileRequest request,
        CancellationToken ct)
    {
        var raw = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!int.TryParse(raw, out var userId))
            return Unauthorized();

        var user = await _db.Users
            .FirstOrDefaultAsync(x => x.Id == userId, ct);

        if (user is null)
            return Unauthorized();

        if (string.IsNullOrWhiteSpace(request.FirstName) ||
            string.IsNullOrWhiteSpace(request.LastName) ||
            string.IsNullOrWhiteSpace(request.Province) ||
            string.IsNullOrWhiteSpace(request.City))
        {
            return BadRequest(new
            {
                message = "First name, last name, province, and city are required."
            });
        }

        user.FirstName = request.FirstName.Trim();
        user.LastName = request.LastName.Trim();
        user.Province = request.Province.Trim();
        user.City = request.City.Trim();
        user.Bio = string.IsNullOrWhiteSpace(request.Bio)
            ? null
            : request.Bio.Trim();

        await _db.SaveChangesAsync(ct);

        var fullName =
            $"{user.FirstName} {user.LastName}".Trim();

        var location = string.IsNullOrWhiteSpace(user.City)
            ? user.Province ?? ""
            : string.IsNullOrWhiteSpace(user.Province)
                ? user.City
                : $"{user.City}, {user.Province}";

        return Ok(new UserDto(
            user.Id,
            fullName,
            user.Email,
            location,
            user.Bio ?? "",
            user.AverageRating));
    }
}