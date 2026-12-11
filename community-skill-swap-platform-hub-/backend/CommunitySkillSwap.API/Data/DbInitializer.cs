using SkillSwap.Api.Data.Entities;
using Microsoft.EntityFrameworkCore;
using SkillSwap.Api.Data.Enums;
namespace SkillSwap.Api.Data;

/// <summary>
/// Runs once at application startup (called from Program.cs) to bring the
/// database up to date and make sure the fixed reference data exists.
/// </summary>
public static class DbInitializer
{
    public static void Initialize(AppDbContext context)
    {
        // Applies any pending EF Core PostgreSQL migrations automatically on startup.
        context.Database.Migrate();

        // Seed the 8 fixed skill categories, but only if they aren't
        // already there, this makes the seed safe to run on every
        // startup, not just the first one.
        if (!context.SkillCategories.Any())
        {
            context.SkillCategories.AddRange(
                new SkillCategory { Name = "Technology & Coding", Icon = "💻", DisplayOrder = 1 },
                new SkillCategory { Name = "Languages & Communication", Icon = "🗣️", DisplayOrder = 2 },
                new SkillCategory { Name = "Trades & DIY", Icon = "🔧", DisplayOrder = 3 },
                new SkillCategory { Name = "Creative & Arts", Icon = "🎨", DisplayOrder = 4 },
                new SkillCategory { Name = "Business & Marketing", Icon = "📈", DisplayOrder = 5 },
                new SkillCategory { Name = "Health, Fitness & Wellness", Icon = "💪", DisplayOrder = 6 },
                new SkillCategory { Name = "Cooking & Culinary", Icon = "🍳", DisplayOrder = 7 },
                new SkillCategory { Name = "Academic & Tutoring", Icon = "📚", DisplayOrder = 8 }
            );

            context.SaveChanges();
        }

        // TODO once the team agrees on demo/test accounts (assignment doc,
        // section 9): seed a handful of demo Users and UserSkills here
        // too, so Arabi, Seth, and Lutendo have real rows to build and
        // test their endpoints against without needing a live frontend.
    }
}
