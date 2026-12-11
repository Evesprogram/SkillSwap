using Microsoft.EntityFrameworkCore;
using SkillSwap.Api.Data.Entities;

namespace SkillSwap.Api.Data;

/// <summary>
/// The single EF Core context for the whole app. Every backend developer
/// injects this to read and write the shared tables, nobody should create
/// a second DbContext, that would risk two separate models of the same
/// database drifting out of sync.
/// </summary>
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    protected AppDbContext(DbContextOptions options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<SkillCategory> SkillCategories => Set<SkillCategory>();
    public DbSet<UserSkill> UserSkills => Set<UserSkill>();
    public DbSet<SwapRequest> SwapRequests => Set<SwapRequest>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<OtpToken> OtpTokens => Set<OtpToken>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Automatically picks up every IEntityTypeConfiguration<T> class
        // in this project (see Data/Configurations), so each entity's
        // Fluent API rules apply without needing to be listed here one by
        // one. Adding a new entity later just means adding its
        // configuration class, this line doesn't need to change.
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);

        base.OnModelCreating(modelBuilder);
    }
}
