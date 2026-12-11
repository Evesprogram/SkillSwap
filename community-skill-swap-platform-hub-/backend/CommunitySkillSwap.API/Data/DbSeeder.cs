using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using SkillSwap.Api.Data.Enums;
using EntityUser = SkillSwap.Api.Data.Entities.User;
using EntitySkillCategory = SkillSwap.Api.Data.Entities.SkillCategory;
using EntityUserSkill = SkillSwap.Api.Data.Entities.UserSkill;

namespace SkillSwap.Api.Data;

public static class DbSeeder
{
    public static readonly string[] Categories =
    [
        "Technology",
        "Education",
        "Trades",
        "Creative",
        "Business",
        "Languages",
        "Other",
        "Technology & Coding",
        "Languages & Communication",
        "Trades & DIY",
        "Creative & Arts",
        "Business & Marketing",
        "Health, Fitness & Wellness",
        "Cooking & Culinary",
        "Academic & Tutoring"
    ];

    public static async Task SeedAsync(
        AppDbContext db,
        CancellationToken ct = default)
    {
        // Seed skill categories if none exist.
        if (!await db.SkillCategories.AnyAsync(ct))
        {
            db.SkillCategories.AddRange(
                Categories.Select((name, index) =>
                    new EntitySkillCategory
                    {
                        Name = name,
                        DisplayOrder = index + 1
                    }));

            await db.SaveChangesAsync(ct);
        }

        // Do not create demo users if users already exist.
        if (await db.Users.AnyAsync(ct))
            return;

        var hasher = new PasswordHasher<EntityUser>();

        var alex = new EntityUser 
        {
            FirstName = "Alex",
            LastName = "Morgan",
            Email = "alex@skillswap.co.za",
            City = "Johannesburg",
            Province = "Gauteng",
            Bio = "Passionate about technology and photography.",
            AverageRating = 4.8
        };

        alex.PasswordHash =
            hasher.HashPassword(
                alex,
                "Password123!");

        var maya = new EntityUser
        {
            FirstName = "Maya",
            LastName = "Chen",
            Email = "maya@skillswap.co.za",
            City = "Cape Town",
            Province = "Western Cape",
            Bio = "Designer who wants to learn to code.",
            AverageRating = 4.9
        };

        maya.PasswordHash =
            hasher.HashPassword(
                maya,
                "Password123!");

        db.Users.AddRange(alex, maya);

        await db.SaveChangesAsync(ct);

        var tech = await db.SkillCategories
            .FirstAsync(
                x => x.Name == "Technology",
                ct);

        var creative = await db.SkillCategories
            .FirstAsync(
                x => x.Name == "Creative",
                ct);

        db.UserSkills.AddRange(
            new EntityUserSkill
            {
                UserId = alex.Id,
                CategoryId = tech.Id,
                SkillName = "Full Stack Web Development",
                IsTeaching = true,
                Proficiency = ProficiencyLevel.Advanced,
                DeliveryMethod = DeliveryMethod.Both,
                Availability = "Weekends",
                Description = "React and ASP.NET mentoring."
            },
            new EntityUserSkill
            {
                UserId = alex.Id,
                CategoryId = creative.Id,
                SkillName = "Photography",
                IsTeaching = false,
                Proficiency = ProficiencyLevel.Beginner,
                DeliveryMethod = DeliveryMethod.InPerson,
                Availability = "Evenings",
                Description = "Want to learn portrait lighting."
            },
            new EntityUserSkill
            {
                UserId = maya.Id,
                CategoryId = creative.Id,
                SkillName = "Photography",
                IsTeaching = true,
                Proficiency = ProficiencyLevel.Expert,
                DeliveryMethod = DeliveryMethod.Both,
                Availability = "Flexible",
                Description = "Studio and outdoor photography."
            },
            new EntityUserSkill
            {
                UserId = maya.Id,
                CategoryId = tech.Id,
                SkillName = "Full Stack Web Development",
                IsTeaching = false,
                Proficiency = ProficiencyLevel.Beginner,
                DeliveryMethod = DeliveryMethod.Online,
                Availability = "Weeknights",
                Description = "Want to learn React."
            });

        await db.SaveChangesAsync(ct);
    }
}