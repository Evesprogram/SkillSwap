using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using SkillSwap.Api.Data.Entities;

namespace SkillSwap.Api.Services;

/// <summary>
/// Creates JWT access tokens for authenticated users.
/// </summary>
public class TokenService
{
    private readonly IConfiguration _config;

    public TokenService(IConfiguration config)
    {
        _config = config;
    }

    /// <summary>
    /// Creates a signed JWT containing the current user's identity.
    /// </summary>
    public string Create(User user)
    {
        // Get the JWT signing key from configuration.
        // The fallback is only intended for local development.
        var key = _config["Jwt:Key"]
            ?? "dev-only-change-me-community-skill-swap-32!";

        var creds = new SigningCredentials(
            new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(key)),
            SecurityAlgorithms.HmacSha256);

        // Read the configured token lifetime.
        // If it is missing or invalid, use 7 days.
        var minutes =
            int.TryParse(
                _config["Jwt:ExpiresMinutes"],
                out var configuredMinutes)
                ? configuredMinutes
                : 10080;

        // Build the user's display name from the current
        // FirstName and LastName fields.
        var fullName =
            $"{user.FirstName} {user.LastName}".Trim();

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"]
                ?? "CommunitySkillSwap",

            audience: _config["Jwt:Audience"]
                ?? "CommunitySkillSwap",

            claims:
            [
                // Used by controllers to identify the
                // authenticated user's database ID.
                new Claim(
                    ClaimTypes.NameIdentifier,
                    user.Id.ToString()),

                // User's email address.
                new Claim(
                    ClaimTypes.Email,
                    user.Email),

                // User's full name.
                new Claim(
                    ClaimTypes.Name,
                    fullName)
            ],

            expires: DateTime.UtcNow.AddMinutes(minutes),

            signingCredentials: creds);

        // Convert the JWT object into the compact token string
        // that is returned to the frontend.
        return new JwtSecurityTokenHandler()
            .WriteToken(token);
    }
}