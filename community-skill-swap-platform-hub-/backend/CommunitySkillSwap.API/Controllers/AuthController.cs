using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SkillSwap.Api.Data;
using SkillSwap.Api.Data.Entities;
using SkillSwap.Api.Models;
using SkillSwap.Api.Services;

namespace SkillSwap.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly TokenService _tokens;
    private readonly EmailService _emailService;
    private readonly PasswordHasher<SkillSwap.Api.Data.Entities.User> _hasher = new();

public AuthController(
    AppDbContext db,
    TokenService tokens,
    EmailService emailService)
{
    _db = db;
    _tokens = tokens;
    _emailService = emailService;
}

    [HttpPost("register")]
public async Task<IActionResult> Register(
    [FromBody] RegisterRequest request,
    CancellationToken ct)
{
    // Validate required fields.
    if (string.IsNullOrWhiteSpace(request.FirstName) ||
        string.IsNullOrWhiteSpace(request.LastName) ||
        string.IsNullOrWhiteSpace(request.Email) ||
        string.IsNullOrWhiteSpace(request.Password) ||
        string.IsNullOrWhiteSpace(request.ConfirmPassword) ||
        string.IsNullOrWhiteSpace(request.Province) ||
        string.IsNullOrWhiteSpace(request.City))
    {
        return BadRequest(new
        {
            message = "First name, last name, email, password, confirm password, province, and city are required."
        });
    }

    // Make sure both password fields match.
    if (request.Password != request.ConfirmPassword)
    {
        return BadRequest(new
        {
            message = "Password and confirm password do not match."
        });
    }

    // Validate password strength against policy.
    var (isValidPassword, passwordErrors) = ValidatePassword(request.Password);
    if (!isValidPassword)
    {
        return BadRequest(new
        {
            message = string.Join(" ", passwordErrors),
            errors = passwordErrors
        });
    }

    var email = request.Email.Trim().ToLowerInvariant();

    // Check whether the email already exists.
    if (await _db.Users.AnyAsync(x => x.Email == email, ct))
    {
        return Conflict(new
        {
            message = "Email is already registered."
        });
    }

    // Create the current User entity.
    var user = new SkillSwap.Api.Data.Entities.User
    {
        FirstName = request.FirstName.Trim(),
        LastName = request.LastName.Trim(),
        Email = email,
        Province = request.Province.Trim(),
        City = request.City.Trim(),
        Bio = null,
        IsEmailVerified = false
    };

    // Hash the password before storing the user.
    user.PasswordHash = _hasher.HashPassword(user, request.Password);

    _db.Users.Add(user);

await _db.SaveChangesAsync(ct);

// Generate a 6-digit email verification OTP.
var otpCode = Random.Shared.Next(100000, 1000000).ToString();

var otp = new OtpToken
{
    UserId = user.Id,
    OtpCode = otpCode,
    Purpose = Data.Enums.OtpPurpose.EmailVerification,
    ExpiresAt = DateTime.UtcNow.AddMinutes(10),
    IsUsed = false
};

_db.OtpTokens.Add(otp);

await _db.SaveChangesAsync(ct);

// Send the verification code to the user's email.
await _emailService.SendVerificationEmailAsync(
    user.Email,
    otpCode);

return Ok(new
{
    message = "Registration successful. Please check your email to verify your account.",
    user = Map(user)
});
}

[HttpPost("verify-email")]
public async Task<IActionResult> VerifyEmail(
    [FromBody] VerifyEmailRequest request,
    CancellationToken ct)
{
    var email = request.Email.Trim().ToLowerInvariant();

    var user = await _db.Users
        .FirstOrDefaultAsync(x => x.Email == email, ct);

    if (user is null)
    {
        return BadRequest(new
        {
            message = "Invalid email or verification code."
        });
    }

    var otp = await _db.OtpTokens
        .Where(x =>
            x.UserId == user.Id &&
            x.Purpose == Data.Enums.OtpPurpose.EmailVerification &&
            x.OtpCode == request.OtpCode &&
            !x.IsUsed)
        .OrderByDescending(x => x.CreatedAt)
        .FirstOrDefaultAsync(ct);

    if (otp is null)
    {
        return BadRequest(new
        {
            message = "Invalid email or verification code."
        });
    }

    if (otp.ExpiresAt <= DateTime.UtcNow)
    {
        return BadRequest(new
        {
            message = "Verification code has expired."
        });
    }

    otp.IsUsed = true;
    user.IsEmailVerified = true;

    await _db.SaveChangesAsync(ct);

    return Ok(new
    {
        message = "Email verified successfully."
    });
}

[HttpPost("resend-otp")]
public async Task<IActionResult> ResendOtp(
    [FromBody] ResendOtpRequest request,
    CancellationToken ct)
{
    var email = request.Email.Trim().ToLowerInvariant();

    var user = await _db.Users
        .FirstOrDefaultAsync(x => x.Email == email, ct);

    if (user is null)
    {
        return BadRequest(new
        {
            message = "Unable to resend verification code."
        });
    }

    if (user.IsEmailVerified)
    {
        return BadRequest(new
        {
            message = "Email is already verified."
        });
    }

    // Mark previous unused email-verification OTPs as used.
    var previousOtps = await _db.OtpTokens
        .Where(x =>
            x.UserId == user.Id &&
            x.Purpose == Data.Enums.OtpPurpose.EmailVerification &&
            !x.IsUsed)
        .ToListAsync(ct);

    foreach (var previousOtp in previousOtps)
    {
        previousOtp.IsUsed = true;
    }

    // Generate a new 6-digit OTP.
    var otpCode = Random.Shared.Next(100000, 1000000).ToString();

    var otp = new OtpToken
    {
        UserId = user.Id,
        OtpCode = otpCode,
        Purpose = Data.Enums.OtpPurpose.EmailVerification,
        ExpiresAt = DateTime.UtcNow.AddMinutes(10),
        IsUsed = false
    };

    _db.OtpTokens.Add(otp);

    await _db.SaveChangesAsync(ct);

    await _emailService.SendVerificationEmailAsync(
    user.Email,
    otpCode);

return Ok(new
{
    message = "A new verification code has been sent to your email."
});
}

[HttpPost("forgot-password")]
public async Task<IActionResult> ForgotPassword(
    [FromBody] ForgotPasswordRequest request,
    CancellationToken ct)
{
    var email = request.Email.Trim().ToLowerInvariant();

    var user = await _db.Users
        .FirstOrDefaultAsync(x => x.Email == email, ct);

    if (user is null)
    {
        return Ok(new
        {
            message = "If the email is registered, a password reset code has been sent."
        });
    }

    // Invalidate previous unused password-reset OTPs.
    var previousOtps = await _db.OtpTokens
        .Where(x =>
            x.UserId == user.Id &&
            x.Purpose == Data.Enums.OtpPurpose.PasswordReset &&
            !x.IsUsed)
        .ToListAsync(ct);

    foreach (var previousOtp in previousOtps)
    {
        previousOtp.IsUsed = true;
    }

    // Generate a new 6-digit password-reset OTP.
    var otpCode = Random.Shared.Next(100000, 1000000).ToString();

    var otp = new OtpToken
    {
        UserId = user.Id,
        OtpCode = otpCode,
        Purpose = Data.Enums.OtpPurpose.PasswordReset,
        ExpiresAt = DateTime.UtcNow.AddMinutes(10),
        IsUsed = false
    };

    _db.OtpTokens.Add(otp);

    await _db.SaveChangesAsync(ct);

    // Send the password reset code to the user's email.
    await _emailService.SendPasswordResetEmailAsync(
        user.Email,
        otpCode);

    return Ok(new
    {
        message = "If the email is registered, a password reset code has been sent."
    });
}

[HttpPost("verify-reset-otp")]
public async Task<IActionResult> VerifyResetOtp(
    [FromBody] VerifyResetOtpRequest request,
    CancellationToken ct)
{
    var email = request.Email.Trim().ToLowerInvariant();

    var user = await _db.Users
        .FirstOrDefaultAsync(x => x.Email == email, ct);

    if (user is null)
    {
        return BadRequest(new
        {
            message = "Invalid email or reset code."
        });
    }

    var otp = await _db.OtpTokens
        .Where(x =>
            x.UserId == user.Id &&
            x.Purpose == Data.Enums.OtpPurpose.PasswordReset &&
            x.OtpCode == request.OtpCode &&
            !x.IsUsed)
        .OrderByDescending(x => x.CreatedAt)
        .FirstOrDefaultAsync(ct);

    if (otp is null)
    {
        return BadRequest(new
        {
            message = "Invalid email or reset code."
        });
    }

    if (otp.ExpiresAt <= DateTime.UtcNow)
    {
        return BadRequest(new
        {
            message = "Reset code has expired."
        });
    }

    return Ok(new
    {
        message = "Reset code verified successfully."
    });
}

[HttpPost("reset-password")]
public async Task<IActionResult> ResetPassword(
    [FromBody] ResetPasswordRequest request,
    CancellationToken ct)
{
    if (request.NewPassword != request.ConfirmPassword)
    {
        return BadRequest(new
        {
            message = "Password and confirm password do not match."
        });
    }

    // Validate new password strength against policy.
    var (isValidNewPassword, newPasswordErrors) = ValidatePassword(request.NewPassword);
    if (!isValidNewPassword)
    {
        return BadRequest(new
        {
            message = string.Join(" ", newPasswordErrors),
            errors = newPasswordErrors
        });
    }

    var email = request.Email.Trim().ToLowerInvariant();

    var user = await _db.Users
        .FirstOrDefaultAsync(x => x.Email == email, ct);

    if (user is null)
    {
        return BadRequest(new
        {
            message = "Invalid email or reset code."
        });
    }

    var otp = await _db.OtpTokens
        .Where(x =>
            x.UserId == user.Id &&
            x.Purpose == Data.Enums.OtpPurpose.PasswordReset &&
            x.OtpCode == request.OtpCode &&
            !x.IsUsed)
        .OrderByDescending(x => x.CreatedAt)
        .FirstOrDefaultAsync(ct);

    if (otp is null)
    {
        return BadRequest(new
        {
            message = "Invalid email or reset code."
        });
    }

    if (otp.ExpiresAt <= DateTime.UtcNow)
    {
        return BadRequest(new
        {
            message = "Reset code has expired."
        });
    }

    user.PasswordHash =
        _hasher.HashPassword(user, request.NewPassword);

    otp.IsUsed = true;

    await _db.SaveChangesAsync(ct);

    return Ok(new
    {
        message = "Password reset successfully."
    });
} 

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request, CancellationToken ct)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await _db.Users.FirstOrDefaultAsync(x => x.Email == email, ct);
        if (user is null)
            return Unauthorized(new { message = "Invalid email or password." });

        var result = _hasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
        if (result == PasswordVerificationResult.Failed)
            return Unauthorized(new { message = "Invalid email or password." });
        
        if (!user.IsEmailVerified)
{
    return Unauthorized(new
    {
        message = "Please verify your email before logging in."
    });
}

        return Ok(new AuthResponse(_tokens.Create(user), Map(user)));
    }

    public static (bool IsValid, List<string> Errors) ValidatePassword(string? password)
    {
        var errors = new List<string>();

        if (string.IsNullOrWhiteSpace(password) || password.Length < 8)
        {
            errors.Add("Password must be at least 8 characters long.");
        }

        if (string.IsNullOrEmpty(password) || !password.Any(char.IsUpper))
        {
            errors.Add("Password must contain at least one uppercase letter.");
        }

        if (string.IsNullOrEmpty(password) || !password.Any(char.IsLower))
        {
            errors.Add("Password must contain at least one lowercase letter.");
        }

        if (string.IsNullOrEmpty(password) || !password.Any(char.IsDigit))
        {
            errors.Add("Password must contain at least one number.");
        }

        if (string.IsNullOrEmpty(password) || !password.Any(c => !char.IsLetterOrDigit(c)))
        {
            errors.Add("Password must contain at least one special character.");
        }

        return (errors.Count == 0, errors);
    }

    private static UserDto Map(SkillSwap.Api.Data.Entities.User user)
{
    var fullName = $"{user.FirstName} {user.LastName}".Trim();

    var location = string.IsNullOrWhiteSpace(user.City)
        ? user.Province ?? ""
        : string.IsNullOrWhiteSpace(user.Province)
            ? user.City
            : $"{user.City}, {user.Province}";

    return new UserDto(
        user.Id,
        fullName,
        user.Email,
        location,
        user.Bio ?? "",
        user.AverageRating);
}
}
