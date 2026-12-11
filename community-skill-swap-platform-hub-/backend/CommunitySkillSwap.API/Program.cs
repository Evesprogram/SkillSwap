using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using Npgsql;
using SkillSwap.Api.Data;
using SkillSwap.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// Configure port binding for Render (Render sets the PORT environment variable)
var port = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrWhiteSpace(port))
{
    builder.WebHost.UseUrls($"http://0.0.0.0:{port}");
}

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Sprintmasters2026 JWT token"
    });

    options.AddSecurityRequirement(document =>
        new OpenApiSecurityRequirement
        {
            [new OpenApiSecuritySchemeReference("Bearer", document)] = new List<string>()
        });
});

// Configure PostgreSQL for local development and hosted environments.
var postgresConnection = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? BuildHostedPostgresConnection(builder.Configuration, builder.Environment);

builder.Services.AddDbContext<AppDbContext>(options =>
{
    options.UseNpgsql(postgresConnection, b =>
    {
        b.MigrationsAssembly(typeof(AppDbContext).Assembly.FullName);
        b.EnableRetryOnFailure(8, TimeSpan.FromSeconds(15), null);
    });
});

builder.Services.AddScoped<SkillService>();
builder.Services.AddScoped<MatchService>();
builder.Services.AddSingleton<TokenService>();
builder.Services.AddScoped<SwapService>();
builder.Services.AddScoped<ReviewService>();
builder.Services.AddScoped<NotificationService>();
builder.Services.AddScoped<EmailService>();

var jwt = builder.Configuration.GetSection("Jwt");
var rawKey = jwt["Key"] ?? (builder.Environment.IsDevelopment()
    ? "dev-only-change-me-community-skill-swap-32!"
    : throw new InvalidOperationException("Jwt:Key is not configured for production environment."));

var key = Encoding.UTF8.GetBytes(rawKey);

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwt["Issuer"] ?? "SkillSwap.Api",
            ValidAudience = jwt["Audience"] ?? "SkillSwap.Client",
            IssuerSigningKey = new SymmetricSecurityKey(key)
        };
    });
builder.Services.AddAuthorization();

// Configure CORS to support local development and production frontend origins
var allowedOrigins = new List<string>
{
    "http://localhost:5173",
    "http://127.0.0.1:5173"
};

var frontendUrl = Environment.GetEnvironmentVariable("FRONTEND_URL")
    ?? builder.Configuration["Frontend:Url"]
    ?? builder.Configuration["FrontendUrl"];

if (!string.IsNullOrWhiteSpace(frontendUrl))
{
    foreach (var url in frontendUrl.Split(new[] { ',', ';', ' ' }, StringSplitOptions.RemoveEmptyEntries))
    {
        var trimmed = url.Trim().TrimEnd('/');
        if (!allowedOrigins.Contains(trimmed, StringComparer.OrdinalIgnoreCase))
        {
            allowedOrigins.Add(trimmed);
        }
    }
}

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
        policy.WithOrigins(allowedOrigins.ToArray())
            .AllowAnyHeader()
            .AllowAnyMethod());
});

var app = builder.Build();

var enableSwagger = app.Environment.IsDevelopment()
    || builder.Configuration.GetValue<bool>("Swagger:Enabled");

if (enableSwagger)
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("Frontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.MapGet("/", () => Results.Ok(new
{
    name = "Community Skill Swap API",
    status = "running",
    docs = "/swagger"
}));

// Standard health check endpoint for monitoring
app.MapGet("/api/health", () => Results.Ok(new
{
    status = "healthy"
}));

// Applies pending migrations and seeds the 8 fixed skill categories on
// every startup, see DbInitializer.cs for what this actually does.
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    DbInitializer.Initialize(db);
}

app.Run();

static string BuildHostedPostgresConnection(
    IConfiguration configuration,
    IHostEnvironment environment)
{
    var host = configuration["DB_HOST"];
    var database = configuration["DB_NAME"];
    var username = configuration["DB_USER"];
    var password = configuration["DB_PASSWORD"];

    if (string.IsNullOrWhiteSpace(host)
        || string.IsNullOrWhiteSpace(database)
        || string.IsNullOrWhiteSpace(username)
        || string.IsNullOrWhiteSpace(password))
    {
        throw new InvalidOperationException(
            "Configure ConnectionStrings:DefaultConnection or all of DB_HOST, DB_NAME, DB_USER, and DB_PASSWORD.");
    }

    return new NpgsqlConnectionStringBuilder
    {
        Host = host,
        Port = configuration.GetValue("DB_PORT", 5432),
        Database = database,
        Username = username,
        Password = password,
        SslMode = environment.IsProduction() ? SslMode.Require : SslMode.Prefer
    }.ConnectionString;
}
