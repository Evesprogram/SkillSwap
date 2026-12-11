# Community Skill Swap Platform

A full-stack MVP for peer-to-peer skill exchange in South Africa.

## Stack
- Frontend: React + TypeScript + Vite
- Backend: ASP.NET Core Web API / C#
- Database: PostgreSQL
- Authentication: JWT

## Run

### Backend
Requirements: .NET 10 SDK and Docker Desktop (for local PostgreSQL).

Start the local database:

```powershell
docker run --name skillswap-postgres `
  -v skillswap-postgres-data:/var/lib/postgresql/data `
  -e POSTGRES_DB=CommunitySkillSwapDb `
  -e POSTGRES_USER=skillswap `
  -e POSTGRES_PASSWORD=LocalDevPassword123! `
  -p 5432:5432 `
  -d postgres:17
```

If the container already exists, start it with `docker start skillswap-postgres`.

From the repo root:

```bash
dotnet run --project backend/CommunitySkillSwap.API/CommunitySkillSwap.csproj
```

Or from the API folder:

```bash
cd backend/CommunitySkillSwap.API
dotnet run --project CommunitySkillSwap.csproj
```

The API listens on `http://localhost:5000`. On startup it creates the PostgreSQL schema and seeds the skill categories.

For a hosted database, set `ConnectionStrings__DefaultConnection` to the provider's PostgreSQL connection string. Do not use the local development connection string in production.
Also set `Jwt__Key` to a long, randomly generated secret and `FRONTEND_URL` to the deployed frontend URL. These production values are intentionally not stored in the repository.
Use pgAdmin or DBeaver to browse the PostgreSQL database; SQL Server Management Studio (SSMS) connects to SQL Server, not PostgreSQL.

Seeded demo login:
- Email: `alex@skillswap.co.za`
- Password: `Password123!`

### Frontend
Requirements: Node.js 20+.

```bash
cd frontend/frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend calls `http://localhost:5000/api`.

## Deploy to Vercel and Render

The frontend is hosted on Vercel, and the ASP.NET API plus a managed PostgreSQL database are hosted on Render. The Render database uses a persistent paid plan; do not replace it with a temporary database or a database stored inside the API container.

### Render API and PostgreSQL

1. Create a Render Blueprint from this repository, using `render.yaml` at the repository root. It provisions the API and PostgreSQL in Frankfurt.
2. When prompted, provide:
   - `Jwt__Key`: a long, unique random secret (at least 32 characters).
   - `FRONTEND_URL`: the production Vercel origin, for example `https://your-app.vercel.app` (no `/` at the end).
   - `EmailSettings__SenderPassword`: the SMTP app password used for account verification emails.
3. Wait for the API deploy to pass its `/api/health` health check. Its base URL will be shown in the Render dashboard.

The API applies EF Core migrations when it starts. Render database credentials are injected as separate environment variables and the production connection uses SSL.

### Vercel frontend

1. Import this repository into Vercel and set the project root directory to `frontend/frontend`.
2. Use the Vite defaults: build command `npm run build`, output directory `dist`, and install command `npm install`.
3. Set the production environment variable `VITE_API_URL` to the Render API URL followed by `/api`, for example `https://your-api.onrender.com/api`.
4. Deploy, then set the Render `FRONTEND_URL` variable to the resulting Vercel origin and redeploy the API if prompted.

The included Vercel rewrite supports React Router routes on direct visits and page refreshes.

### Data persistence notes

The app stores its existing user, skill, swap, review, notification, and verification data in PostgreSQL. The Render managed database keeps that data independently of API container redeploys. Deploying creates a new hosted database; it does not copy records from a local Docker database, so export/import local data separately if it needs to be retained.

There is currently no chat/conversation entity or chat API in this application. Hosting changes will preserve supported application records, but will not create chat history support. The browser stores the login token and cached user profile in local storage; clearing browser storage signs the user out but does not delete database records.

## Tests

```bash
dotnet test tests/CommunitySkillSwap.Tests/CommunitySkillSwap.Tests.csproj
```
