namespace SkillSwap.Api.Models;

public class User
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string PasswordHash { get; set; } = "";
    public string Location { get; set; } = "";
    public string Bio { get; set; } = "";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public List<Skill> Skills { get; set; } = new();
}

public class Skill
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Category { get; set; } = "";
    public bool IsTeaching { get; set; }
    public int UserId { get; set; }
    public User User { get; set; } = null!;
}

public enum RequestStatus
{
    Pending,
    Accepted,
    Declined,
    Completed
}

public class MatchRequest
{
    public int Id { get; set; }
    public int RequesterId { get; set; }
    public User Requester { get; set; } = null!;
    public int RecipientId { get; set; }
    public User Recipient { get; set; } = null!;
    public int SkillId { get; set; }
    public Skill Skill { get; set; } = null!;
    public RequestStatus Status { get; set; } = RequestStatus.Pending;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class Review
{
    public int Id { get; set; }
    public int MatchRequestId { get; set; }
    public MatchRequest MatchRequest { get; set; } = null!;
    public int ReviewerId { get; set; }
    public int ReviewedUserId { get; set; }
    public int Rating { get; set; }
    public string Comment { get; set; } = "";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
