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

    public UsersController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet("me")]
    public async Task<IActionResult> Me(CancellationToken ct)
    {
        // Get the authenticated user's ID from the JWT.
        var raw = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!int.TryParse(raw, out var userId))
            return Unauthorized();

        // Find the user using the current database context.
        var user = await _db.Users
            .FirstOrDefaultAsync(x => x.Id == userId, ct);

        if (user is null)
            return Unauthorized();

        // Build the user's full name.
        var fullName =
            $"{user.FirstName} {user.LastName}".Trim();

        // Build the location from the separate database fields.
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

        var nameParts = request.FirstName.Trim();

        user.FirstName = nameParts;
        user.LastName = request.LastName.Trim();
        user.Province = request.Province.Trim();
        user.City = request.City.Trim();
        user.Bio = request.Bio?.Trim();

        await _db.SaveChangesAsync(ct);

        return Ok(new
        {
            message = "Profile updated successfully."
        });
    }

    [HttpGet("{id:int}/public-profile")]
    public async Task<IActionResult> PublicProfile(
        int id,
        CancellationToken ct)
    {
        var user = await _db.Users
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        if (user is null)
        {
            return NotFound(new
            {
                message = "User not found."
            });
        }

        var fullName =
            $"{user.FirstName} {user.LastName}".Trim();

        var location = string.IsNullOrWhiteSpace(user.City)
            ? user.Province ?? ""
            : string.IsNullOrWhiteSpace(user.Province)
                ? user.City
                : $"{user.City}, {user.Province}";

        return Ok(new PublicProfileDto(
            user.Id,
            fullName,
            location,
            user.Bio ?? "",
            user.AverageRating));
    }

    // Public profile plus that user's skills, used by the profile page
    [HttpGet("{id:int}/full-profile")]
    public async Task<IActionResult> FullProfile(
        int id,
        CancellationToken ct)
    {
        var user = await _db.Users
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        if (user is null)
        {
            return NotFound(new
            {
                message = "User not found."
            });
        }

        var fullName =
            $"{user.FirstName} {user.LastName}".Trim();

        var location = string.IsNullOrWhiteSpace(user.City)
            ? user.Province ?? ""
            : string.IsNullOrWhiteSpace(user.Province)
                ? user.City
                : $"{user.City}, {user.Province}";

        // Only public skill details are returned, never contact information.
        var skills = await _db.UserSkills
            .Where(s => s.UserId == id)
            .Select(s => new
            {
                id = s.Id,
                skillName = s.SkillName,
                category = s.Category != null ? s.Category.Name : "",
                isTeaching = s.IsTeaching,
                proficiency = s.Proficiency.ToString(),
                deliveryMethod = s.DeliveryMethod.ToString(),
                availability = s.Availability ?? "",
                description = s.Description ?? ""
            })
            .ToListAsync(ct);

        return Ok(new
        {
            id = user.Id,
            name = fullName,
            location,
            bio = user.Bio ?? "",
            averageRating = user.AverageRating,
            skills
        });
    }

    // Returns the signed-in user's contact preferences.
    [HttpGet("me/contact-preferences")]
    public async Task<IActionResult> GetContactPreferences(CancellationToken ct)
    {
        var raw = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!int.TryParse(raw, out var userId))
            return Unauthorized();

        var user = await _db.Users
            .FirstOrDefaultAsync(x => x.Id == userId, ct);

        if (user is null)
            return Unauthorized();

        return Ok(new ContactPreferencesDto(
            user.ContactByEmail,
            user.ContactByWhatsApp,
            user.WhatsAppNumber));
    }

    // Saves how accepted swap partners may contact the signed-in user.
    [HttpPut("me/contact-preferences")]
    public async Task<IActionResult> UpdateContactPreferences(
        [FromBody] ContactPreferencesDto request,
        CancellationToken ct)
    {
        var raw = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!int.TryParse(raw, out var userId))
            return Unauthorized();

        var user = await _db.Users
            .FirstOrDefaultAsync(x => x.Id == userId, ct);

        if (user is null)
            return Unauthorized();

        var normalized = NormalizeWhatsApp(request.WhatsAppNumber);

        // A WhatsApp number is required only when sharing it.
        if (request.ContactByWhatsApp && normalized is null)
        {
            return BadRequest(new
            {
                message = "Enter a valid WhatsApp number, for example 082 123 4567 or +27 82 123 4567."
            });
        }

        user.ContactByEmail = request.ContactByEmail;
        user.ContactByWhatsApp = request.ContactByWhatsApp;
        user.WhatsAppNumber = normalized;

        await _db.SaveChangesAsync(ct);

        return Ok(new ContactPreferencesDto(
            user.ContactByEmail,
            user.ContactByWhatsApp,
            user.WhatsAppNumber));
    }

    // Turns "082 123 4567" or "+27 82 123 4567" into "+27821234567".
    // Returns null when the number is missing or not a plausible phone number.
    private static string? NormalizeWhatsApp(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw))
            return null;

        var digits = new string(raw.Where(char.IsDigit).ToArray());

        if (digits.StartsWith("0"))
            digits = "27" + digits.Substring(1);

        if (digits.Length < 10 || digits.Length > 15)
            return null;

        return "+" + digits;
    }
}

// Contact settings used by the profile page and the partner contact step.
public record ContactPreferencesDto(
    bool ContactByEmail,
    bool ContactByWhatsApp,
    string? WhatsAppNumber);