namespace SkillSwap.Api.Models;

public record RegisterDto(string Name, string Email, string Password, string Location, string Bio);
public record LoginDto(string Email, string Password);
public record AuthResponse(string Token, UserDto User);
public record UserDto(int Id, string Name, string Email, string Location, string Bio, double Rating);
public record SkillDto(int Id, string Name, string Category, bool IsTeaching, int UserId, string UserName, string Location);
public record CreateSkillDto(string Name, string Category, bool IsTeaching);
public record CreateRequestDto(int SkillId);
public record UpdateRequestDto(RequestStatus Status);
public record ReviewDto(int MatchRequestId, int Rating, string Comment);
