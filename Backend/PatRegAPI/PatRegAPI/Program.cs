using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using PatRegAPI.Data;
using PatRegAPI.Data.Seeders;
using PatRegAPI.Middleware;
using PatRegAPI.Models.Identity;
using PatRegAPI.Repositories.Implementations;
using PatRegAPI.Repositories.Interfaces;
using PatRegAPI.Services.Implementations;
using PatRegAPI.Services.Interfaces;
using Serilog;
using System.Text;

Log.Logger = new LoggerConfiguration()
    .ReadFrom.Configuration(new ConfigurationBuilder()
        .AddJsonFile("appsettings.json")
        .Build())
    .Enrich.FromLogContext()
    .Enrich.WithMachineName()
    .Enrich.WithThreadId()
    .CreateLogger();

try
{
    Log.Information("Starting Patient Registration API");

    var builder = WebApplication.CreateBuilder(args);

    builder.Host.UseSerilog();

    // =========================
    // DATABASE
    // =========================
    builder.Services.AddDbContext<ApplicationDbContext>(options =>
        options.UseSqlServer(
            builder.Configuration.GetConnectionString("DefaultConnection")
        ));

    // =========================
    // IDENTITY CORE (NO COOKIES)
    // =========================
    builder.Services
        .AddIdentityCore<ApplicationUser>(options =>
        {
            options.Password.RequireDigit = true;
            options.Password.RequireUppercase = true;
            options.Password.RequireLowercase = true;
            options.Password.RequireNonAlphanumeric = false;
            options.Password.RequiredLength = 6;
            options.User.RequireUniqueEmail = true;
        })
        .AddRoles<IdentityRole>()
        .AddEntityFrameworkStores<ApplicationDbContext>()
        .AddSignInManager()
        .AddDefaultTokenProviders();

    // =========================
    // JWT AUTHENTICATION
    // =========================
    var jwtSettings = builder.Configuration.GetSection("Jwt");

    var jwtKey = jwtSettings["Key"];
    if (string.IsNullOrEmpty(jwtKey))
        throw new Exception("JWT Key is missing in configuration.");

    var key = Encoding.UTF8.GetBytes(jwtKey);

    builder.Services
        .AddAuthentication(options =>
        {
            options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
            options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
        })
        .AddJwtBearer(options =>
        {
            options.RequireHttpsMetadata = false; // TRUE in production
            options.SaveToken = true;

            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,
                ValidIssuer = jwtSettings["Issuer"],
                ValidAudience = jwtSettings["Audience"],
                IssuerSigningKey = new SymmetricSecurityKey(key),
                ClockSkew = TimeSpan.Zero
            };
        });

    builder.Services.AddAuthorization();

    // =========================
    // DEPENDENCY INJECTION
    // =========================
    builder.Services.AddHttpContextAccessor();
    builder.Services.AddHttpClient();
    builder.Services.AddScoped<IPatientRepository, PatientRepository>();
    builder.Services.AddScoped<IPatientService, PatientService>();
    builder.Services.AddScoped<IKidneyProfileRepository, KidneyProfileRepository>();
    builder.Services.AddScoped<IKidneyProfileService, KidneyProfileService>();
    builder.Services.AddScoped<ILabResultRepository, LabResultRepository>();
    builder.Services.AddScoped<ILabResultService, LabResultService>();
    builder.Services.AddScoped<IClinicalAssessmentRepository, ClinicalAssessmentRepository>();
    builder.Services.AddScoped<IClinicalAssessmentService, ClinicalAssessmentService>();
    builder.Services.AddScoped<IAssessmentTemplateRepository, AssessmentTemplateRepository>();
    builder.Services.AddScoped<IAssessmentTemplateService, AssessmentTemplateService>();
    builder.Services.AddScoped<IAssessmentQuestionRepository, AssessmentQuestionRepository>();
    builder.Services.AddScoped<IAssessmentQuestionService, AssessmentQuestionService>();
    builder.Services.AddScoped<IAssessmentResponseRepository, AssessmentResponseRepository>();
    builder.Services.AddScoped<IInsuranceRepository, InsuranceRepository>();
    builder.Services.AddScoped<IInsuranceService, InsuranceService>();
    builder.Services.AddScoped<IApplicationService, ApplicationService>();
    builder.Services.AddScoped<IEmailService, EmailService>();
    builder.Services.AddScoped<ITokenService, TokenService>();

    builder.Services.AddControllers()
        .AddJsonOptions(options =>
        {
            options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
        });

    // =========================
    // CORS
    // =========================
    var corsPolicyName = "AllowAngularApp";

    builder.Services.AddCors(options =>
    {
        options.AddPolicy(corsPolicyName, policy =>
        {
            policy
                .WithOrigins("http://localhost:4200")
                .AllowAnyHeader()
                .AllowAnyMethod();
        });
    });

    // =========================
    // SWAGGER + JWT SUPPORT
    // =========================
    builder.Services.AddEndpointsApiExplorer();

    builder.Services.AddSwaggerGen(options =>
    {
        options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
        {
            Description = "Enter JWT token like: Bearer {your token}",
            Name = "Authorization",
            In = ParameterLocation.Header,
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT"
        });

        options.AddSecurityRequirement(new OpenApiSecurityRequirement
        {
            {
                new OpenApiSecurityScheme
                {
                    Reference = new OpenApiReference
                    {
                        Type = ReferenceType.SecurityScheme,
                        Id = "Bearer"
                    }
                },
                Array.Empty<string>()
            }
        });
    });

    var app = builder.Build();

    // =========================
    // ROLE SEEDING
    // =========================
    using (var scope = app.Services.CreateScope())
    {
        var services = scope.ServiceProvider;

        var roleManager = services.GetRequiredService<RoleManager<IdentityRole>>();
        var userManager = services.GetRequiredService<UserManager<ApplicationUser>>();

        await RoleSeeder.SeedRolesAsync(roleManager);
        await AdminSeeder.SeedAdminAsync(userManager, roleManager);
    }

    // =========================
    // MIDDLEWARE PIPELINE
    // =========================
    app.UseHttpsRedirection();

    app.UseSerilogRequestLogging();

    app.UseMiddleware<GlobalExceptionMiddleware>();

    if (app.Environment.IsDevelopment())
    {
        app.UseSwagger();
        app.UseSwaggerUI();
    }

    app.UseCors(corsPolicyName);

    app.UseAuthentication();
    app.UseAuthorization();

    app.MapControllers();

    app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Application terminated unexpectedly");
}
finally
{
    Log.CloseAndFlush();
}
