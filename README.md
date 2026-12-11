# SkillSwap SA

A community platform that matches people who can teach a skill with people who want to learn it. Users list the skills they offer and the skills they want, get matched with others, send swap requests, contact each other once a swap is accepted, and leave reviews after the session. No money changes hands.

**Live demo:** https://sprintmasters-skillswap.vercel.app/

The demo runs on free hosting, so the first load can take up to a minute while the server wakes up.

![SkillSwap screenshot](SkillSwap.png)

## Features

- **Accounts and authentication:** register and log in with JWT-based authentication. Passwords are hashed with BCrypt.
- **Skill profiles:** list the skills you can teach and the skills you want to learn, with proficiency, delivery method and availability.
- **Matching:** find users whose skills complement yours, filtered by category and location.
- **Swap requests:** propose a swap, then accept, decline, complete or cancel it. The swap lifecycle is Proposed, Accepted, Completed (or Declined, Cancelled).
- **Contact after acceptance:** partners can reach each other by email or WhatsApp, based on each person's contact preferences.
- **Reviews:** rate your swap partner on overall experience, skill knowledge, reliability and communication, with a "would swap again" answer. One review per person per swap.
- **Notifications:** in-app notifications for requests, acceptances and completed swaps.
- **Email verification:** SMTP email support for account verification and password reset.
- **API documentation:** interactive Swagger UI for every endpoint.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | ASP.NET Core Web API (.NET 10, C#) |
| Database | Entity Framework Core with SQL Server (local development) and PostgreSQL on Neon (deployed) |
| Auth | JWT bearer tokens, BCrypt password hashing |
| Docs | Swagger (Swashbuckle) |
| Hosting | Vercel (frontend), Render with Docker (API), Neon (database) |

## Project Structure

```
backend/
  SkillSwap.Api/
    Controllers/   Auth, Users, Skills, Matches, Swaps, Reviews, Notifications
    Data/          AppDbContext (EF Core), DbInitializer
    Models/        Entities, enums and DTOs
community-skill-swap-platform-hub-/   React frontend
```

## API Overview

| Controller | Purpose |
|---|---|
| `AuthController` | Register, log in, email verification, password reset |
| `UsersController` | User profiles, public profiles, contact preferences |
| `SkillsController` | Skills offered and wanted |
| `MatchesController` | Skill matching between users |
| `SwapsController` | Propose, accept, decline, complete and cancel swaps, partner contact |
| `ReviewsController` | Reviews after a completed swap |
| `NotificationsController` | In-app notifications and read status |

Full request and response details are in Swagger at `/swagger` when the API is running.

## Running Locally

### Prerequisites
- .NET SDK
- SQL Server (LocalDB or Express)
- Node.js
  
Replace the values in quotes with your own secret key and connection string.
### Backend
```bash
cd backend/SkillSwap.Api
dotnet user-secrets set "Jwt:Key" "your-long-random-secret-key"
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "your-sql-server-connection-string"
dotnet ef database update
dotnet run
```

### Frontend
```bash
cd community-skill-swap-platform-hub-
npm install
npm run dev
```
The frontend runs on `http://localhost:5173`. In production it reads the API address from the `VITE_API_URL` environment variable.

Secrets such as the JWT key, connection string and SMTP password are kept out of source control. Set them with user secrets or environment variables.

## Deployment

The deployed version runs on a separate `deploy-render` branch that uses PostgreSQL instead of SQL Server.

- **Frontend:** Vercel
- **API:** Render, built from a Dockerfile
- **Database:** Neon (PostgreSQL)

We first planned to host on Azure App Service and Azure SQL, but the free tier quota blocked the deployment, so the hosting was rebuilt on the stack above. Because Render's free tier sleeps when idle, the frontend sends a warm-up request and retries failed calls while the server wakes up.

## Team

Built by team SprintMasters as a team project during the Techbridle Foundation Full Stack Developer programme (2026).

- Setlhomara "Seth" Malefo ([@sethmalefo-del](https://github.com/sethmalefo-del)): skills and matching
- Lutendo Mphalama ([@LutendoG](https://github.com/LutendoG)): swaps, reviews, notifications and dashboard
- Arabi Sehlola ([@arabisehlola-create](https://github.com/arabisehlola-create)): authentication, email verification and profiles
- Eva Tsatsi ([@Evesprogram](https://github.com/Evesprogram)): database and EF Core foundation, deployment, integration

## My Contribution

This is what I worked on as Eva Tsatsi.

### Database and EF Core foundation (assigned role)
- Designed the shared data layer the rest of the team built on: 7 tables (Users, SkillCategories, UserSkills, SwapRequests, Reviews, Notifications, OtpTokens), 5 enums and 10 foreign-key relationships.
- Added the constraints and indexes the features depend on: a unique email, a unique (SwapId, ReviewerId) pair to prevent duplicate reviews, and location and matching indexes.
- Built the EF Core layer: entities, DbContext, Fluent API configuration, migrations, and a DbInitializer that seeds the eight skill categories.

### Deployment
- Azure's free tier kept hitting quota limits (App Service and Azure SQL), so I rebuilt the hosting: API on Render (Docker), PostgreSQL on Neon, frontend on Vercel.
- Maintained the separate `deploy-render` branch for the PostgreSQL version, leaving the SQL Server code on the other branches.
- Added a warm-up request and retry logic in the frontend to handle Render's cold starts.

### Integration and fixes after review
- Wired the swap request flow to the API so requests are saved, and replaced placeholder profile data with a real public profile endpoint and page.
- Added contact preferences with WhatsApp number validation and `wa.me` links, plus a Contact Partner window shown after a swap is accepted.
- Persisted reviews and showed real partner location and rating on swap cards.
- Handled expired sessions by clearing the token and redirecting to login.
- Fixed text contrast across dropdowns, notifications, modals and skill cards.

### What I learned
- Placeholder data hid real bugs, so I now replace sample data early.
- Plan deployment and tier limits on day one.
- A shared schema needs agreement before changes, because every teammate depends on it.
