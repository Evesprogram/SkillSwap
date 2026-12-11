namespace SkillSwap.Api.Models;

public enum ProficiencyLevel { Beginner, Intermediate, Advanced, Expert }
public enum DeliveryMethod { Online, InPerson, Both }

public record SkillCategoryDto(int Id, string Name);

public record UserSkillDto(
    int Id,
    string SkillName,
    string Category,
    bool IsTeaching,
    string Proficiency,
    string DeliveryMethod,
    string Availability,
    string Description);

public record CreateUserSkillRequest(
    string SkillName,
    string Category,
    bool IsTeaching,
    string Proficiency,
    string DeliveryMethod,
    string Availability,
    string Description);

public record UpdateUserSkillRequest(
    string SkillName,
    string Category,
    bool IsTeaching,
    string Proficiency,
    string DeliveryMethod,
    string Availability,
    string Description);

public record SkillSearchQuery(
    string? Name,
    string? Category,
    string? DeliveryMethod,
    string? Location,
    bool? IsTeaching,
    int Page = 1,
    int PageSize = 10);

public record SkillDirectoryItemDto(
    int Id,
    string SkillName,
    string Category,
    bool IsTeaching,
    string Proficiency,
    string DeliveryMethod,
    string Availability,
    string Description,
    int UserId,
    string UserName,
    string City,
    string Province);

public record PagedResult<T>(IReadOnlyList<T> Items, int Page, int PageSize, int TotalCount);

public record MatchDto(
    int MatchedUserId,
    string MatchedUserName,
    string City,
    string Province,
    string SkillTheyTeach,
    string SkillYouTeach,
    string CategoryTheyTeach,
    string CategoryYouTeach,
    int LocationScore,
    int TheirSkillId,
    int MySkillId,
    double PartnerRating,
    string DeliveryMethod);

public record UserDto(int Id, string Name, string Email, string Location, string Bio, double Rating);

public record RegisterRequest(
    string FirstName,
    string LastName,
    string Email,
    string Password,
    string ConfirmPassword,
    string Province,
    string City);

public record LoginRequest(string Email, string Password);

public record AuthResponse(string Token, UserDto User);

public record CreateSkillSimpleRequest(string Name, string Category, bool IsTeaching);

public record SkillListItemDto(
    int Id,
    string Name,
    string Category,
    bool IsTeaching,
    int UserId,
    string UserName,
    string Location);

public record CreateMatchRequest(int SkillId, int RecipientId);

public record UpdateMatchRequest(string Status);

public record SwapMatchDto(
    int Id,
    string Skill,
    string Status,
    int RequesterId,
    string Requester,
    int RecipientId,
    string Recipient);

public record ProposeSwapRequest(
    int RecipientId,
    int MySkillId,
    int TheirSkillId,
    string DeliveryMethod,
    string? ProposalNote);

public record SwapItemDto(
    int Id,
    int RequesterId,
    string RequesterName,
    int RecipientId,
    string RecipientName,
    int MySkillId,
    string MySkill,
    int TheirSkillId,
    string TheirSkill,
    string DeliveryMethod,
    string? ProposalNote,
    string Status,
    DateTime CreatedAt,
    DateTime? CompletedAt,
    // Extra details so swap cards can show real partner info and saved reviews.
    string RequesterLocation = "",
    double RequesterRating = 0,
    string RecipientLocation = "",
    double RecipientRating = 0,
    bool HasReviewed = false,
    int? MyRating = null,
    string? MyComment = null,
    DateTime? MyReviewedAt = null);

public record UpdateSwapStatusRequest(
    string Status);

public record PartnerContactDto(
    string PartnerName,
    string Email,
    string? WhatsAppNumber);

public record CreateReviewRequest(
    int OverallRating,
    int SkillKnowledgeRating,
    int ReliabilityRating,
    int CommunicationRating,
    bool WouldSwapAgain,
    string? Comment);

public record ReviewItemDto(
    int Id,
    int SwapId,
    int ReviewerId,
    int RevieweeId,
    string ReviewerName,
    string RevieweeName,
    int OverallRating,
    int SkillKnowledgeRating,
    int ReliabilityRating,
    int CommunicationRating,
    bool WouldSwapAgain,
    string? Comment,
    DateTime CreatedAt);

public record NotificationItemDto(
    int Id,
    string Type,
    string Title,
    string Message,
    string? TargetRoute,
    bool IsRead,
    DateTime CreatedAt);

public record VerifyEmailRequest(
    string Email,
    string OtpCode);

public record ResendOtpRequest(string Email);

public record ForgotPasswordRequest(string Email);

public record VerifyResetOtpRequest(
    string Email,
    string OtpCode);

public record ResetPasswordRequest(
    string Email,
    string OtpCode,
    string NewPassword,
    string ConfirmPassword);

public record UpdateProfileRequest(
    string FirstName,
    string LastName,
    string Province,
    string City,
    string? Bio);

public record PublicProfileDto(
    int Id,
    string Name,
    string Location,
    string Bio,
    double Rating);