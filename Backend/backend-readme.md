# Integrated Kidney Care API - Backend Architecture Documentation

## 1️⃣ Project Overview

### Business Context

The **Integrated Kidney Care (IKC) API** is an enterprise-grade healthcare management system designed specifically for nephrology practices and dialysis centers. The system manages the complete lifecycle of chronic kidney disease (CKD) patients, from initial registration through ongoing clinical assessments, laboratory monitoring, and treatment planning.

### System Purpose

This API serves as the backend foundation for:
- **Patient Registration & Demographics Management**: Comprehensive patient data including medical record numbers (MRN), contact information, and emergency contacts
- **Kidney Profile Management**: Tracking CKD stages, dialysis types, and treatment timelines
- **Laboratory Results Tracking**: Recording and monitoring critical kidney function indicators (Creatinine, GFR, BUN, Potassium, Hemoglobin, Albumin)
- **Clinical Assessment Workflow**: Dynamic assessment engine supporting customizable templates, questions, and structured response collection
- **Role-Based Access Control**: Granular permissions for Admin, Doctor, Nurse, and Receptionist roles
- **Audit Trail**: Complete tracking of who created/modified records and when

### Architectural Goals

1. **Clean Architecture Compliance**: Strict separation of concerns across Controller → Service → Repository → DbContext layers
2. **Stateless Authentication**: JWT-based authentication with zero server-side session storage
3. **Security-First Design**: Role-based authorization, ownership validation, and comprehensive input validation
4. **Scalability**: Stateless design enables horizontal scaling without session affinity
5. **Maintainability**: Clear module boundaries, consistent patterns, and minimal coupling
6. **Extensibility**: Dynamic assessment engine allows runtime configuration without code changes

### Technology Stack

- **Framework**: ASP.NET Core 8.0 (LTS)
- **Language**: C# 12
- **Database**: SQL Server (via Entity Framework Core 8)
- **Authentication**: ASP.NET Core Identity + JWT Bearer Tokens
- **Logging**: Serilog with structured logging
- **API Documentation**: Swagger/OpenAPI 3.0
- **Dependency Injection**: Built-in ASP.NET Core DI Container
- **ORM**: Entity Framework Core 8 with Code-First Migrations

---

## 2️⃣ High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│                    (Angular SPA / Swagger UI)                    │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTPS + JWT Bearer Token
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      MIDDLEWARE PIPELINE                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ 1. HTTPS Redirection                                      │  │
│  │ 2. Serilog Request Logging                                │  │
│  │ 3. Global Exception Middleware (Centralized Error Handler)│  │
│  │ 4. CORS (Angular App Origin)                              │  │
│  │ 5. Authentication (JWT Validation)                        │  │
│  │ 6. Authorization (Role Claims Validation)                 │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                       CONTROLLER LAYER                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Responsibilities:                                         │  │
│  │ • HTTP Request/Response Handling                          │  │
│  │ • Model Validation (ModelState)                           │  │
│  │ • JWT Claims Extraction (ClaimTypes.NameIdentifier)       │  │
│  │ • Authorization Attribute Application ([Authorize])       │  │
│  │ • Delegate Business Logic to Service Layer                │  │
│  │ • Return Appropriate HTTP Status Codes                    │  │
│  │                                                            │  │
│  │ Controllers:                                               │  │
│  │ • AuthController (Login, Register)                        │  │
│  │ • PatientController (CRUD)                                │  │
│  │ • KidneyProfilesController (CRUD)                         │  │
│  │ • LabResultsController (CRUD)                             │  │
│  │ • ClinicalAssessmentsController (Workflow + Responses)    │  │
│  │ • AssessmentTemplatesController (Admin Only)              │  │
│  │ • AssessmentQuestionsController (Admin Only)              │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                        SERVICE LAYER                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Responsibilities:                                         │  │
│  │ • Business Rule Enforcement                               │  │
│  │ • Cross-Entity Validation                                 │  │
│  │ • Ownership Validation (CreatedByUserId checks)           │  │
│  │ • Status Workflow Management                              │  │
│  │ • Entity Relationship Validation                          │  │
│  │ • DTO ↔ Entity Mapping                                    │  │
│  │ • Transaction Coordination                                │  │
│  │                                                            │  │
│  │ Services:                                                  │  │
│  │ • TokenService (JWT Generation)                           │  │
│  │ • PatientService (MRN Uniqueness, Doctor Validation)      │  │
│  │ • KidneyProfileService (1-per-patient, Dialysis Rules)    │  │
│  │ • LabResultService (Range Validation, Future Date Check)  │  │
│  │ • ClinicalAssessmentService (Status Flow, Responses)      │  │
│  │ • AssessmentTemplateService (Name Uniqueness, IsActive)   │  │
│  │ • AssessmentQuestionService (DisplayOrder, OptionsJson)   │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      REPOSITORY LAYER                            │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Responsibilities:                                         │  │
│  │ • Data Access Abstraction                                 │  │
│  │ • LINQ Query Construction                                 │  │
│  │ • Entity Framework DbContext Operations                   │  │
│  │ • Include() Navigation Property Loading                   │  │
│  │ • NO Business Logic                                       │  │
│  │ • NO Validation                                           │  │
│  │                                                            │  │
│  │ Repositories:                                              │  │
│  │ • PatientRepository (GetByMRNAsync)                       │  │
│  │ • KidneyProfileRepository (GetByPatientIdAsync)           │  │
│  │ • LabResultRepository (GetByPatientIdAsync)               │  │
│  │ • ClinicalAssessmentRepository (Include Responses)        │  │
│  │ • AssessmentTemplateRepository (GetByNameAsync)           │  │
│  │ • AssessmentQuestionRepository (DisplayOrder Check)       │  │
│  │ • AssessmentResponseRepository (BulkInsert, Delete)       │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DATABASE CONTEXT LAYER                        │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ ApplicationDbContext (IdentityDbContext<ApplicationUser>) │  │
│  │                                                            │  │
│  │ Responsibilities:                                         │  │
│  │ • DbSet<T> Definitions                                    │  │
│  │ • Entity Relationship Configuration (Fluent API)          │  │
│  │ • Enum → String Conversions                               │  │
│  │ • Unique Constraints & Indexes                            │  │
│  │ • Decimal Precision Configuration                         │  │
│  │ • DeleteBehavior.Restrict (Prevent Cascade Cycles)        │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                       SQL SERVER DATABASE                        │
│  • Patients, KidneyProfiles, LabResults                         │
│  • ClinicalAssessments, AssessmentTemplates                     │
│  • AssessmentQuestions, AssessmentResponses                     │
│  • AspNetUsers, AspNetRoles, AspNetUserRoles                    │
└─────────────────────────────────────────────────────────────────┘
```

### Layer Responsibilities Summary

| Layer | Allowed Operations | Forbidden Operations |
|-------|-------------------|---------------------|
| **Controller** | HTTP handling, ModelState validation, JWT extraction, Authorization attributes | Business logic, Database queries, Entity manipulation |
| **Service** | Business rules, Validation, DTO mapping, Workflow enforcement | Direct DbContext access, HTTP concerns |
| **Repository** | LINQ queries, DbContext operations, Navigation loading | Business validation, DTO mapping, Workflow logic |
| **DbContext** | Entity configuration, Relationships, Constraints | Business logic, Validation, HTTP concerns |

---

## 3️⃣ Authentication & Authorization

### Identity Core Configuration

The system uses **ASP.NET Core Identity** without cookies (stateless):

```csharp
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
```

**Key Points**:
- `AddIdentityCore` instead of `AddIdentity` (no cookie middleware)
- Password complexity enforced at Identity level
- Unique email constraint
- Role support via `AddRoles<IdentityRole>()`

### JWT Configuration

**Token Generation** (TokenService.cs):
```csharp
var claims = new List<Claim>
{
    new Claim(JwtRegisteredClaimNames.Sub, user.Id),
    new Claim(JwtRegisteredClaimNames.Email, user.Email!),
    new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
    new Claim(ClaimTypes.NameIdentifier, user.Id),  // ← Used throughout system
    new Claim(ClaimTypes.Name, user.Email!)
};
claims.AddRange(roles.Select(role => new Claim(ClaimTypes.Role, role)));
```

**Token Validation** (Program.cs):
```csharp
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtSettings["Issuer"],
        ValidAudience = jwtSettings["Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(key),
        ClockSkew = TimeSpan.Zero  // ← No grace period for expired tokens
    };
});
```

### Token Claims Structure

| Claim Type | Value | Usage |
|------------|-------|-------|
| `sub` | User.Id | JWT standard subject claim |
| `email` | User.Email | User identification |
| `jti` | Guid | Unique token identifier |
| `ClaimTypes.NameIdentifier` | User.Id | **Primary user ID extraction** |
| `ClaimTypes.Name` | User.Email | Display name |
| `ClaimTypes.Role` | Admin/Doctor/Nurse/Receptionist | Authorization decisions |

### Role-Based Authorization

**AppRoles Constants** (Constants/AppRoles.cs):
```csharp
public static class AppRoles
{
    public const string Admin = "Admin";
    public const string Doctor = "Doctor";
    public const string Nurse = "Nurse";
    public const string Receptionist = "Receptionist";
}
```

**Authorization Patterns**:

1. **Single Role**:
```csharp
[Authorize(Roles = AppRoles.Admin)]
public async Task<IActionResult> CreateTemplate(...)
```

2. **Multiple Roles**:
```csharp
[Authorize(Roles = $"{AppRoles.Doctor},{AppRoles.Nurse},{AppRoles.Admin}")]
public async Task<IActionResult> GetAssessments(...)
```

3. **Controller-Level + Method-Level**:
```csharp
[ApiController]
[Authorize(Roles = AppRoles.Admin)]  // All endpoints require Admin
public class AssessmentTemplatesController : ControllerBase
```

### ClaimTypes.NameIdentifier Usage Pattern

**Extraction in Controllers**:
```csharp
var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
if (string.IsNullOrEmpty(userId))
    return Unauthorized(new { message = "User not authenticated." });
```

**Extraction in Services** (via IHttpContextAccessor):
```csharp
var userId = _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);
if (string.IsNullOrEmpty(userId))
    throw new UnauthorizedAccessException("User not authenticated.");
```

**Usage Scenarios**:
- Setting `CreatedByUserId` on entity creation
- Setting `AddedByUserId` on lab results
- Ownership validation (e.g., "Can only submit your own assessments")
- Audit trail tracking

### Ownership Validation Pattern

**Example from ClinicalAssessmentService**:
```csharp
public async Task<bool> SubmitAsync(int id, string userId)
{
    var assessment = await _repository.GetByIdAsync(id);
    if (assessment == null) return false;

    // Ownership check
    if (assessment.CreatedByUserId != userId)
        throw new UnauthorizedAccessException("You can only submit your own assessments.");

    // Status validation
    if (assessment.Status != AssessmentStatus.Draft)
        throw new ArgumentException("Assessment has already been submitted.");

    assessment.Status = AssessmentStatus.Submitted;
    await _repository.UpdateAsync(assessment);
    return true;
}
```

### Swagger JWT Integration

**Configuration** (Program.cs):
```csharp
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
```

**Usage Flow**:
1. User calls `/api/auth/login` with credentials
2. System validates credentials and returns JWT token
3. User clicks "Authorize" button in Swagger UI
4. User enters: `Bearer <token>`
5. All subsequent requests include `Authorization: Bearer <token>` header
6. Middleware validates token and populates `HttpContext.User` with claims

### Security Flow: Login to Protected Endpoint

```
┌──────────┐
│  Client  │
└────┬─────┘
     │
     │ POST /api/auth/login
     │ { email, password }
     ▼
┌─────────────────┐
│ AuthController  │
└────┬────────────┘
     │
     │ 1. FindByEmailAsync(email)
     │ 2. Check IsActive flag
     │ 3. CheckPasswordSignInAsync(user, password)
     ▼
┌─────────────────┐
│  TokenService   │
└────┬────────────┘
     │
     │ 1. GetRolesAsync(user)
     │ 2. Build Claims (NameIdentifier, Email, Roles)
     │ 3. Sign with HMACSHA256
     │ 4. Set expiration (DurationInMinutes)
     ▼
┌──────────┐
│  Client  │ ← Returns: { "token": "eyJhbGc..." }
└────┬─────┘
     │
     │ GET /api/patients
     │ Authorization: Bearer eyJhbGc...
     ▼
┌─────────────────────────┐
│ JWT Middleware          │
│ (UseAuthentication)     │
└────┬────────────────────┘
     │
     │ 1. Extract token from Authorization header
     │ 2. Validate signature (IssuerSigningKey)
     │ 3. Validate issuer/audience
     │ 4. Check expiration (ClockSkew = 0)
     │ 5. Populate HttpContext.User with claims
     ▼
┌─────────────────────────┐
│ Authorization Middleware│
│ (UseAuthorization)      │
└────┬────────────────────┘
     │
     │ 1. Check [Authorize] attribute
     │ 2. Validate required roles from ClaimTypes.Role
     │ 3. Allow/Deny request
     ▼
┌─────────────────┐
│ PatientController│ ← Request proceeds if authorized
└─────────────────┘
```

### Role Seeding

**RoleSeeder.cs**:
```csharp
public static async Task SeedRolesAsync(RoleManager<IdentityRole> roleManager)
{
    var roles = new[] { AppRoles.Admin, AppRoles.Doctor, AppRoles.Nurse, AppRoles.Receptionist };
    foreach (var role in roles)
    {
        if (!await roleManager.RoleExistsAsync(role))
            await roleManager.CreateAsync(new IdentityRole(role));
    }
}
```

**AdminSeeder.cs**:
```csharp
public static async Task SeedAdminAsync(UserManager<ApplicationUser> userManager, RoleManager<IdentityRole> roleManager)
{
    var adminEmail = "admin@kidneycare.com";
    var existingAdmin = await userManager.FindByEmailAsync(adminEmail);
    if (existingAdmin != null) return;

    var adminUser = new ApplicationUser
    {
        UserName = adminEmail,
        Email = adminEmail,
        FullName = "System Administrator",
        FacilityName = "Main Dialysis Center",
        EmailConfirmed = true,
        IsActive = true
    };

    var result = await userManager.CreateAsync(adminUser, "Admin123");
    if (result.Succeeded)
        await userManager.AddToRoleAsync(adminUser, AppRoles.Admin);
}
```

**Seeding Execution** (Program.cs):
```csharp
using (var scope = app.Services.CreateScope())
{
    var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
    var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();

    await RoleSeeder.SeedRolesAsync(roleManager);
    await AdminSeeder.SeedAdminAsync(userManager, roleManager);
}
```

**Default Admin Credentials**:
- Email: `admin@kidneycare.com`
- Password: `Admin123`
- Role: `Admin`

---

## 4️⃣ Database Design & Relationships

### Entity Relationship Diagram (Text-Based)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          AspNetUsers (Identity)                          │
│  • Id (PK)                                                               │
│  • Email (Unique)                                                        │
│  • FullName                                                              │
│  • FacilityName                                                          │
│  • IsActive                                                              │
└───────┬─────────────────────────────────────────────────────────────────┘
        │
        │ 1:M (PrimaryNephrologistId)
        │
        ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                               Patient                                    │
│  • Id (PK)                                                               │
│  • MRN (Unique, Required, MaxLength: 20)                                │
│  • FirstName, LastName, MiddleName                                      │
│  • DateOfBirth, Gender, Race                                            │
│  • MobilePhone, Email, Address (Street, City, State, ZipCode)          │
│  • SSN, MaritalStatus                                                   │
│  • EmergencyContact (Name, Relationship, Phone)                         │
│  • PrimaryNephrologistId (FK → AspNetUsers) [DeleteBehavior.Restrict]  │
│  • CreatedByUserId, CreatedAt, UpdatedAt, IsDeleted                     │
└───┬───────────┬─────────────┬─────────────┬───────────────────────────┘
    │           │             │             │
    │ 1:1       │ 1:M         │ 1:M         │ 1:M
    │           │             │             │
    ▼           ▼             ▼             ▼
┌─────────┐ ┌──────────┐ ┌──────────────┐ ┌──────────┐
│ Kidney  │ │ LabResult│ │ Clinical     │ │Insurance │
│ Profile │ │          │ │ Assessment   │ │          │
└─────────┘ └──────────┘ └──────────────┘ └──────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                           KidneyProfile                                  │
│  • Id (PK)                                                               │
│  • PatientId (FK → Patient, Unique) [DeleteBehavior.Restrict]          │
│  • CKDStage (Enum: Stage1-5, ESRD)                                     │
│  • DialysisType (Enum: None, Hemodialysis, PeritonealDialysis)         │
│  • DialysisStartDate (nullable)                                         │
│  • PrimaryDiagnosis, Notes                                              │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                             LabResult                                    │
│  • Id (PK)                                                               │
│  • PatientId (FK → Patient, Indexed) [DeleteBehavior.Restrict]         │
│  • TestDate (Indexed)                                                   │
│  • Creatinine (decimal 6,2)                                             │
│  • GFR (decimal 6,2)                                                    │
│  • BUN (decimal 6,2)                                                    │
│  • Potassium (decimal 5,2)                                              │
│  • Hemoglobin (decimal 5,2)                                             │
│  • Albumin (decimal 5,2)                                                │
│  • AddedByUserId (FK → AspNetUsers) [DeleteBehavior.Restrict]          │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                        ClinicalAssessment                                │
│  • Id (PK)                                                               │
│  • PatientId (FK → Patient, Indexed) [DeleteBehavior.Restrict]         │
│  • TemplateId (FK → AssessmentTemplate, Indexed) [Restrict]            │
│  • CreatedByUserId (FK → AspNetUsers) [DeleteBehavior.Restrict]        │
│  • Status (Enum: Draft, Submitted, Reviewed)                            │
│  • ReviewedByUserId (nullable)                                          │
│  • CreatedAt, ReviewedAt                                                │
└───────┬─────────────────────────────────────────────────────────────────┘
        │
        │ 1:M
        │
        ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        AssessmentResponse                                │
│  • Id (PK)                                                               │
│  • ClinicalAssessmentId (FK, Indexed) [DeleteBehavior.Restrict]        │
│  • QuestionId (FK → AssessmentQuestion, Indexed) [Restrict]            │
│  • AnswerValue (nullable string)                                        │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                        AssessmentTemplate                                │
│  • Id (PK)                                                               │
│  • Name (Required, MaxLength: 150)                                      │
│  • Description (MaxLength: 250, nullable)                               │
│  • IsActive (bool, default: true)                                       │
│  • CreatedByUserId (FK → AspNetUsers)                                   │
│  • CreatedAt                                                             │
└───────┬─────────────────────────────────────────────────────────────────┘
        │
        │ 1:M
        │
        ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        AssessmentQuestion                                │
│  • Id (PK)                                                               │
│  • TemplateId (FK → AssessmentTemplate, Indexed) [Restrict]            │
│  • QuestionText (Required, MaxLength: 500)                              │
│  • QuestionType (Enum: Text, Number, Date, Radio, Checkbox, Dropdown)  │
│  • IsRequired (bool)                                                    │
│  • DisplayOrder (int, unique per template)                              │
│  • OptionsJson (nullable, required for Radio/Dropdown)                  │
└─────────────────────────────────────────────────────────────────────────┘
```

### Relationship Details

#### Patient → PrimaryNephrologist (M:1)
- **Foreign Key**: `PrimaryNephrologistId` → `AspNetUsers.Id`
- **Delete Behavior**: `Restrict` (Cannot delete user if assigned as nephrologist)
- **Business Rule**: PrimaryNephrologist must have `Doctor` role
- **Validation**: Enforced in `PatientService.CreateAsync()` and `UpdateAsync()`

#### Patient → KidneyProfile (1:1)
- **Foreign Key**: `KidneyProfile.PatientId` → `Patient.Id`
- **Unique Constraint**: `PatientId` (One profile per patient)
- **Delete Behavior**: `Restrict`
- **Business Rule**: Only one KidneyProfile allowed per patient
- **Validation**: Enforced in `KidneyProfileService.CreateAsync()`

#### Patient → LabResults (1:M)
- **Foreign Key**: `LabResult.PatientId` → `Patient.Id`
- **Index**: `PatientId` (for efficient patient-based queries)
- **Index**: `TestDate` (for chronological sorting)
- **Delete Behavior**: `Restrict`
- **Ordering**: Results returned in descending `TestDate` order

#### Patient → ClinicalAssessments (1:M)
- **Foreign Key**: `ClinicalAssessment.PatientId` → `Patient.Id`
- **Index**: `PatientId`
- **Delete Behavior**: `Restrict`
- **Ordering**: Assessments returned in descending `CreatedAt` order

#### LabResult → AddedByUser (M:1)
- **Foreign Key**: `AddedByUserId` → `AspNetUsers.Id`
- **Delete Behavior**: `Restrict`
- **Business Rule**: Set from JWT `ClaimTypes.NameIdentifier` in service layer
- **Audit Purpose**: Track who added each lab result

#### ClinicalAssessment → Template (M:1)
- **Foreign Key**: `TemplateId` → `AssessmentTemplate.Id`
- **Index**: `TemplateId`
- **Delete Behavior**: `Restrict` (Cannot delete template if used)
- **Business Rule**: Template must exist and be active at creation time

#### ClinicalAssessment → CreatedByUser (M:1)
- **Foreign Key**: `CreatedByUserId` → `AspNetUsers.Id`
- **Delete Behavior**: `Restrict`
- **Business Rule**: Set from JWT, used for ownership validation

#### ClinicalAssessment → Responses (1:M)
- **Foreign Key**: `AssessmentResponse.ClinicalAssessmentId` → `ClinicalAssessment.Id`
- **Index**: `ClinicalAssessmentId`
- **Delete Behavior**: `Restrict`
- **Business Rule**: Responses can only be added when Status = Draft

#### AssessmentTemplate → Questions (1:M)
- **Foreign Key**: `AssessmentQuestion.TemplateId` → `AssessmentTemplate.Id`
- **Index**: `TemplateId`
- **Delete Behavior**: `Restrict` (Changed from Cascade to prevent cycles)
- **Business Rule**: Questions can only be added to active templates

#### AssessmentQuestion → Responses (1:M)
- **Foreign Key**: `AssessmentResponse.QuestionId` → `AssessmentQuestion.Id`
- **Index**: `QuestionId`
- **Delete Behavior**: `Restrict`
- **Business Rule**: Question must belong to assessment's template

### DeleteBehavior.Restrict Strategy

**Why Restrict Everywhere?**

SQL Server prevents multiple cascade paths to the same table. Since `Patient` is referenced by multiple entities, and `AspNetUsers` is referenced by multiple entities, using `Cascade` would create conflicts.

**Implications**:
- Manual cleanup required before deleting entities
- Prevents accidental data loss
- Enforces explicit deletion logic
- Maintains referential integrity

**Example Conflict Without Restrict**:
```
Patient → LabResult (Cascade)
Patient → ClinicalAssessment (Cascade)
ClinicalAssessment → AssessmentResponse (Cascade)

Deleting Patient would trigger:
1. Delete all LabResults
2. Delete all ClinicalAssessments
   → Which triggers delete of all AssessmentResponses

But AssessmentResponse also references AssessmentQuestion
→ Cascade path conflict!
```

### Unique Constraints

| Entity | Column | Purpose |
|--------|--------|---------|
| `Patient` | `MRN` | Medical Record Number must be unique across system |
| `KidneyProfile` | `PatientId` | Enforce 1:1 relationship (one profile per patient) |
| `ApplicationUser` | `Email` | Prevent duplicate user accounts |

**Validation Flow**:
1. **Database Level**: Unique index enforces constraint
2. **Service Level**: Pre-check before insert (e.g., `GetByMRNAsync()`)
3. **Error Handling**: `ArgumentException` thrown if duplicate detected

### Indexes for Performance

| Entity | Indexed Columns | Purpose |
|--------|----------------|---------|
| `Patient` | `MRN` | Unique constraint + fast lookup |
| `KidneyProfile` | `PatientId` | Unique constraint + fast patient profile retrieval |
| `LabResult` | `PatientId` | Fast retrieval of all patient lab results |
| `LabResult` | `TestDate` | Chronological sorting and filtering |
| `ClinicalAssessment` | `PatientId` | Fast retrieval of patient assessments |
| `ClinicalAssessment` | `TemplateId` | Fast retrieval of assessments by template |
| `AssessmentQuestion` | `TemplateId` | Fast retrieval of template questions |
| `AssessmentResponse` | `ClinicalAssessmentId` | Fast retrieval of assessment responses |
| `AssessmentResponse` | `QuestionId` | Fast validation of question-response relationships |

### Decimal Precision Configuration

**LabResult Decimal Fields**:

```csharp
entity.Property(e => e.Creatinine).HasPrecision(6, 2);  // Range: -9999.99 to 9999.99
entity.Property(e => e.GFR).HasPrecision(6, 2);
entity.Property(e => e.BUN).HasPrecision(6, 2);
entity.Property(e => e.Potassium).HasPrecision(5, 2);   // Range: -999.99 to 999.99
entity.Property(e => e.Hemoglobin).HasPrecision(5, 2);
entity.Property(e => e.Albumin).HasPrecision(5, 2);
```

**Rationale**:
- **Precision 6,2**: Allows values up to 9999.99 (sufficient for Creatinine, GFR, BUN)
- **Precision 5,2**: Allows values up to 999.99 (sufficient for Potassium, Hemoglobin, Albumin)
- **2 Decimal Places**: Standard medical precision for lab values
- **Database Storage**: Exact decimal storage (no floating-point errors)

### Enum Storage Strategy

**All Enums Stored as Strings**:

```csharp
builder.Entity<Patient>()
    .Property(p => p.Gender)
    .HasConversion<string>();

builder.Entity<KidneyProfile>()
    .Property(k => k.CKDStage)
    .HasConversion<string>();
```

**Advantages**:
- **Readability**: Database values are human-readable ("Male" vs 1)
- **Debugging**: Easier to query and understand data
- **Migration Safety**: Adding enum values doesn't break existing data
- **API Clarity**: JSON responses show string values

**Disadvantages**:
- **Storage**: Slightly more storage than integers
- **Performance**: Minimal impact with proper indexing

**Enum Definitions**:
- `Gender`: Male, Female, Other
- `MaritalStatus`: Single, Married, Divorced, Widowed
- `CKDStage`: Stage1, Stage2, Stage3, Stage4, Stage5, ESRD
- `DialysisType`: None, Hemodialysis, PeritonealDialysis
- `AssessmentStatus`: Draft (1), Submitted (2), Reviewed (3)
- `QuestionType`: Text (1), Number (2), Date (3), Radio (4), Checkbox (5), Dropdown (6)

### Navigation Property Initialization

**Problem**: Null reference exceptions when accessing collections

**Solution**: Initialize in entity constructors

```csharp
public class Patient
{
    public Patient()
    {
        LabResults = new List<LabResult>();
        ClinicalAssessments = new List<ClinicalAssessment>();
        Insurances = new List<Insurance>();
    }
    
    public ICollection<LabResult> LabResults { get; set; }
    public ICollection<ClinicalAssessment> ClinicalAssessments { get; set; }
    public ICollection<Insurance> Insurances { get; set; }
}
```

**Alternative**: Initialize in service layer when creating entities

```csharp
var assessment = new ClinicalAssessment
{
    // ... properties
    Responses = new List<AssessmentResponse>()
};
```

---

## 5️⃣ Module Breakdown

### Patient Module

**Purpose**: Manage patient demographics, contact information, and medical record numbers.

**Endpoints**:
- `POST /api/patient` - Create patient (Admin/Doctor/Nurse/Receptionist)
- `GET /api/patient` - Get all patients (Admin/Doctor/Nurse/Receptionist)
- `GET /api/patient/{id}` - Get patient by ID (Admin/Doctor/Nurse/Receptionist)
- `PUT /api/patient/{id}` - Update patient (Admin/Doctor/Nurse/Receptionist)
- `DELETE /api/patient/{id}` - Delete patient (Admin only)

**DTOs**:
- `CreatePatientDto`: MRN, FirstName, LastName, DateOfBirth, Gender, Race, Contact Info, PrimaryNephrologistId
- `UpdatePatientDto`: All fields except MRN (immutable), CreatedByUserId, CreatedAt
- `PatientResponseDto`: All patient fields including audit fields
- `PatientListDto`: Subset for list views (Id, Name, DOB, Gender, Phone, City, State)

**Business Rules**:

1. **MRN Uniqueness**:
   ```csharp
   var existingPatient = await _repository.GetByMRNAsync(dto.MRN);
   if (existingPatient != null)
       throw new ArgumentException($"MRN '{dto.MRN}' already exists.");
   ```

2. **PrimaryNephrologist Validation**:
   ```csharp
   var doctor = await _userManager.FindByIdAsync(dto.PrimaryNephrologistId);
   if (doctor == null)
       throw new ArgumentException("Primary Nephrologist not found.");
   
   var roles = await _userManager.GetRolesAsync(doctor);
   if (!roles.Contains(AppRoles.Doctor))
       throw new ArgumentException("Primary Nephrologist must be a Doctor.");
   ```

3. **CreatedByUserId from JWT**:
   ```csharp
   var userId = _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);
   patient.CreatedByUserId = userId;
   patient.CreatedAt = DateTime.UtcNow;
   ```

4. **MRN Immutability**:
   - MRN not included in `UpdatePatientDto`
   - Cannot be changed after creation
   - Ensures medical record integrity

5. **Soft Delete**:
   - `IsDeleted` flag instead of hard delete
   - Preserves referential integrity
   - Allows audit trail retention

**Validation Logic**:
- Required fields enforced via `[Required]` attributes
- Email format validated via `[EmailAddress]`
- Phone format validated via `[Phone]`
- State normalized to uppercase
- MaxLength constraints on all string fields

**Authorization Rules**:
- Create/Read/Update: Admin, Doctor, Nurse, Receptionist
- Delete: Admin only

**Flow Diagram**:
```
Client → POST /api/patient
         ↓
PatientController.Create()
         ↓ Extract userId from JWT
         ↓ Validate ModelState
         ↓
PatientService.CreateAsync(dto)
         ↓ Validate MRN uniqueness
         ↓ Validate PrimaryNephrologistId exists and is Doctor
         ↓ Set CreatedByUserId from JWT
         ↓ Set CreatedAt, IsDeleted
         ↓
PatientRepository.CreateAsync(patient)
         ↓ DbContext.Patients.Add()
         ↓ SaveChangesAsync()
         ↓
Return PatientResponseDto
```

---

### KidneyProfile Module

**Purpose**: Track chronic kidney disease stage, dialysis type, and treatment timeline for each patient.

**Endpoints**:
- `POST /api/kidneyprofiles` - Create profile (Doctor/Nurse)
- `GET /api/kidneyprofiles/patient/{patientId}` - Get profile by patient (Doctor/Nurse/Admin)
- `GET /api/kidneyprofiles/{id}` - Get profile by ID (Doctor/Nurse/Admin)
- `PUT /api/kidneyprofiles/{id}` - Update profile (Doctor/Nurse)
- `DELETE /api/kidneyprofiles/{id}` - Delete profile (Admin only)

**DTOs**:
- `CreateKidneyProfileDto`: PatientId, CKDStage, DialysisType, DialysisStartDate, PrimaryDiagnosis, Notes
- `UpdateKidneyProfileDto`: All fields except PatientId (immutable)
- `KidneyProfileResponseDto`: All profile fields

**Business Rules**:

1. **One Profile Per Patient**:
   ```csharp
   var existing = await _repository.GetByPatientIdAsync(dto.PatientId);
   if (existing != null)
       throw new InvalidOperationException($"Patient {dto.PatientId} already has a kidney profile.");
   ```

2. **Patient Existence Validation**:
   ```csharp
   var patient = await _patientRepository.GetByIdAsync(dto.PatientId);
   if (patient == null)
       throw new KeyNotFoundException($"Patient with ID {dto.PatientId} not found.");
   ```

3. **DialysisType and DialysisStartDate Relationship**:
   ```csharp
   if (dto.DialysisType != DialysisType.None && !dto.DialysisStartDate.HasValue)
       throw new ArgumentException("DialysisStartDate is required when DialysisType is not None.");
   
   if (dto.DialysisType == DialysisType.None && dto.DialysisStartDate.HasValue)
       throw new ArgumentException("DialysisStartDate must be null when DialysisType is None.");
   ```

4. **PatientId Immutability**:
   - PatientId not included in `UpdateKidneyProfileDto`
   - Cannot reassign profile to different patient
   - Maintains 1:1 relationship integrity

**Validation Logic**:
- CKDStage enum validation (Stage1-5, ESRD)
- DialysisType enum validation (None, Hemodialysis, PeritonealDialysis)
- Conditional DialysisStartDate requirement
- MaxLength on PrimaryDiagnosis (250 characters)

**Authorization Rules**:
- Create/Update: Doctor, Nurse
- Read: Doctor, Nurse, Admin
- Delete: Admin only

**Flow Diagram**:
```
Client → POST /api/kidneyprofiles
         ↓
KidneyProfilesController.Create()
         ↓ Validate ModelState
         ↓
KidneyProfileService.CreateAsync(dto)
         ↓ Validate Patient exists
         ↓ Check if profile already exists for patient
         ↓ Validate DialysisType/DialysisStartDate relationship
         ↓
KidneyProfileRepository.CreateAsync(profile)
         ↓ DbContext.KidneyProfiles.Add()
         ↓ SaveChangesAsync()
         ↓
Return KidneyProfileResponseDto
```

---

### LabResult Module

**Purpose**: Record and track laboratory test results for kidney function monitoring.

**Endpoints**:
- `POST /api/labresults` - Create lab result (Doctor/Nurse)
- `GET /api/labresults/patient/{patientId}` - Get results by patient (Doctor/Nurse/Admin)
- `GET /api/labresults/{id}` - Get result by ID (Doctor/Nurse/Admin)
- `PUT /api/labresults/{id}` - Update result (Doctor only)
- `DELETE /api/labresults/{id}` - Delete result (Admin only)

**DTOs**:
- `CreateLabResultDto`: PatientId, TestDate, Creatinine, GFR, BUN, Potassium, Hemoglobin, Albumin
- `UpdateLabResultDto`: All fields except PatientId, AddedByUserId
- `LabResultResponseDto`: All fields including AddedByUserId

**Business Rules**:

1. **Patient Existence Validation**:
   ```csharp
   var patient = await _patientRepository.GetByIdAsync(dto.PatientId);
   if (patient == null)
       throw new KeyNotFoundException($"Patient with ID {dto.PatientId} not found.");
   ```

2. **TestDate Future Validation**:
   ```csharp
   if (dto.TestDate > DateTime.UtcNow)
       throw new ArgumentException("TestDate cannot be in the future.");
   ```

3. **AddedByUserId from JWT**:
   ```csharp
   var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
   labResult.AddedByUserId = userId;
   ```

4. **Validation Ranges** (enforced in DTO):
   ```csharp
   [Range(0, 20)] public decimal Creatinine { get; set; }
   [Range(0, 200)] public decimal GFR { get; set; }
   [Range(0, 200)] public decimal BUN { get; set; }
   [Range(0, 10)] public decimal Potassium { get; set; }
   [Range(0, 25)] public decimal Hemoglobin { get; set; }
   [Range(0, 10)] public decimal Albumin { get; set; }
   ```

5. **Optional GFR/CKDStage Warning**:
   ```csharp
   if (dto.GFR < 15)
       _logger.LogWarning("Low GFR detected: {GFR} for Patient {PatientId}", dto.GFR, dto.PatientId);
   ```

6. **Chronological Ordering**:
   - Results returned in descending TestDate order
   - Most recent results appear first

**Decimal Precision**:
- Creatinine, GFR, BUN: `decimal(6,2)` - Range: 0.00 to 9999.99
- Potassium, Hemoglobin, Albumin: `decimal(5,2)` - Range: 0.00 to 999.99

**Authorization Rules**:
- Create: Doctor, Nurse
- Read: Doctor, Nurse, Admin
- Update: Doctor only
- Delete: Admin only

**Flow Diagram**:
```
Client → POST /api/labresults
         ↓
LabResultsController.Create()
         ↓ Extract userId from JWT
         ↓ Validate ModelState (ranges)
         ↓
LabResultService.CreateAsync(dto, userId)
         ↓ Validate Patient exists
         ↓ Validate TestDate not in future
         ↓ Set AddedByUserId from JWT
         ↓ Optional: Log GFR warning
         ↓
LabResultRepository.CreateAsync(labResult)
         ↓ DbContext.LabResults.Add()
         ↓ SaveChangesAsync()
         ↓
Return LabResultResponseDto
```

---

### ClinicalAssessment Module

**Purpose**: Manage clinical assessment workflow with status transitions (Draft → Submitted → Reviewed).

**Endpoints**:
- `POST /api/clinicalassessments` - Create assessment (Doctor)
- `POST /api/clinicalassessments/{id}/responses` - Submit responses (Doctor)
- `POST /api/clinicalassessments/submit/{id}` - Submit assessment (Doctor)
- `POST /api/clinicalassessments/review/{id}` - Review assessment (Admin)
- `GET /api/clinicalassessments/patient/{patientId}` - Get assessments (Doctor/Nurse/Admin)

**DTOs**:
- `CreateClinicalAssessmentDto`: PatientId, TemplateId
- `ClinicalAssessmentResponseDto`: All fields including Status, timestamps, userIds
- `ResponseDto`: QuestionId, AnswerValue

**Status Workflow**:

```
┌───────┐  SubmitResponsesAsync()  ┌───────────┐  SubmitAsync()  ┌──────────┐
│ Draft │ ────────────────────────→│   Draft   │ ───────────────→│Submitted │
│       │  (Add/Update Responses)  │(Responses)│  (Validate All) │          │
└───────┘                           └───────────┘                 └────┬─────┘
                                                                        │
                                                                        │ ReviewAsync()
                                                                        │ (Admin Only)
                                                                        ▼
                                                                  ┌──────────┐
                                                                  │ Reviewed │
                                                                  └──────────┘
```

**Business Rules**:

1. **Assessment Creation**:
   ```csharp
   var patient = await _patientRepository.GetByIdAsync(dto.PatientId);
   if (patient == null)
       throw new KeyNotFoundException($"Patient with ID {dto.PatientId} not found.");
   
   var assessment = new ClinicalAssessment
   {
       PatientId = dto.PatientId,
       TemplateId = dto.TemplateId,
       CreatedByUserId = userId,
       Status = AssessmentStatus.Draft,
       CreatedAt = DateTime.UtcNow
   };
   ```

2. **Submit Responses** (Doctor Only):
   ```csharp
   // Validate assessment exists and is Draft
   if (assessment.Status != AssessmentStatus.Draft)
       throw new InvalidOperationException("Can only add responses to Draft assessments.");
   
   // Validate ownership
   if (assessment.CreatedByUserId != doctorUserId)
       throw new UnauthorizedAccessException("You can only add responses to your own assessments.");
   
   // Validate all questions belong to template
   var templateQuestions = await _questionRepository.GetByTemplateIdAsync(assessment.TemplateId);
   var templateQuestionIds = templateQuestions.Select(q => q.Id).ToHashSet();
   
   foreach (var response in responses)
   {
       if (!templateQuestionIds.Contains(response.QuestionId))
           throw new ArgumentException($"Question {response.QuestionId} does not belong to template.");
   }
   
   // Validate all required questions have answers
   var requiredQuestionIds = templateQuestions.Where(q => q.IsRequired).Select(q => q.Id).ToHashSet();
   var answeredQuestionIds = responses.Select(r => r.QuestionId).ToHashSet();
   var missingRequired = requiredQuestionIds.Except(answeredQuestionIds).ToList();
   
   if (missingRequired.Any())
       throw new ArgumentException($"Missing required questions: {string.Join(", ", missingRequired)}");
   
   // Delete existing responses and insert new ones
   await _responseRepository.DeleteByAssessmentIdAsync(assessmentId);
   await _responseRepository.BulkInsertAsync(responseEntities);
   ```

3. **Submit Assessment** (Doctor Only):
   ```csharp
   // Validate ownership
   if (assessment.CreatedByUserId != userId)
       throw new UnauthorizedAccessException("You can only submit your own assessments.");
   
   // Validate status
   if (assessment.Status != AssessmentStatus.Draft)
       throw new ArgumentException("Assessment has already been submitted.");
   
   // Validate all required responses are present
   var templateQuestions = await _questionRepository.GetByTemplateIdAsync(assessment.TemplateId);
   var requiredQuestionIds = templateQuestions.Where(q => q.IsRequired).Select(q => q.Id).ToHashSet();
   var responses = await _responseRepository.GetByAssessmentIdAsync(id);
   var answeredQuestionIds = responses.Select(r => r.QuestionId).ToHashSet();
   var missingRequired = requiredQuestionIds.Except(answeredQuestionIds).ToList();
   
   if (missingRequired.Any())
       throw new InvalidOperationException($"Cannot submit: Missing required questions {string.Join(", ", missingRequired)}");
   
   assessment.Status = AssessmentStatus.Submitted;
   ```

4. **Review Assessment** (Admin Only):
   ```csharp
   // Validate status
   if (assessment.Status != AssessmentStatus.Submitted)
       throw new ArgumentException("Assessment must be submitted before it can be reviewed.");
   
   assessment.Status = AssessmentStatus.Reviewed;
   assessment.ReviewedByUserId = adminUserId;
   assessment.ReviewedAt = DateTime.UtcNow;
   ```

**Authorization Rules**:
- Create: Doctor only
- Submit Responses: Doctor only (ownership validated)
- Submit Assessment: Doctor only (ownership validated)
- Review: Admin only
- View: Doctor, Nurse, Admin

**Flow Diagram**:
```
Doctor → POST /api/clinicalassessments
         { patientId: 1, templateId: 1 }
         ↓
         Status = Draft, CreatedByUserId = doctorId
         ↓
Doctor → POST /api/clinicalassessments/1/responses
         [{ questionId: 1, answerValue: "Yes" }, ...]
         ↓
         Validate: Draft status, ownership, questions belong to template, all required answered
         ↓
         Delete existing responses, Insert new responses
         ↓
Doctor → POST /api/clinicalassessments/submit/1
         ↓
         Validate: Draft status, ownership, all required responses present
         ↓
         Status = Submitted
         ↓
Admin  → POST /api/clinicalassessments/review/1
         ↓
         Validate: Submitted status
         ↓
         Status = Reviewed, ReviewedByUserId = adminId, ReviewedAt = now
```

---

### Dynamic Assessment Engine

**Purpose**: Provide runtime-configurable clinical assessment templates without code changes.

**Architecture Components**:
1. **AssessmentTemplate**: Container for questions (e.g., "Initial Consultation", "Monthly Review")
2. **AssessmentQuestion**: Individual questions with types (Text, Number, Date, Radio, Checkbox, Dropdown)
3. **ClinicalAssessment**: Instance of template filled out for specific patient
4. **AssessmentResponse**: Answers to questions within an assessment

**Endpoints**:

**Template Management (Admin Only)**:
- `POST /api/assessmenttemplates` - Create template
- `GET /api/assessmenttemplates` - Get all templates
- `GET /api/assessmenttemplates/{id}` - Get template by ID
- `PATCH /api/assessmenttemplates/deactivate/{id}` - Deactivate template

**Question Management (Admin Only)**:
- `POST /api/assessmentquestions` - Create question
- `GET /api/assessmentquestions/template/{templateId}` - Get questions by template
- `GET /api/assessmentquestions/{id}` - Get question by ID
- `DELETE /api/assessmentquestions/{id}` - Delete question

**DTOs**:
- `CreateAssessmentTemplateDto`: Name, Description
- `AssessmentTemplateResponseDto`: Id, Name, Description, IsActive, CreatedAt
- `CreateAssessmentQuestionDto`: TemplateId, QuestionText, QuestionType, IsRequired, DisplayOrder, OptionsJson
- `QuestionResponseDto`: All question fields

**Business Rules**:

#### Template Creation (Admin Only)

```csharp
// 1. Validate name uniqueness
var existing = await _templateRepository.GetByNameAsync(dto.Name);
if (existing != null)
    throw new ArgumentException($"Template with name '{dto.Name}' already exists.");

// 2. Set CreatedByUserId from JWT
var template = new AssessmentTemplate
{
    Name = dto.Name,
    Description = dto.Description,
    CreatedByUserId = adminUserId,
    CreatedAt = DateTime.UtcNow,
    IsActive = true
};
```

#### Template Deactivation (Admin Only)

```csharp
// 1. Check if template is used by any clinical assessments
if (await _templateRepository.IsUsedByClinicalAssessmentAsync(id))
    throw new InvalidOperationException("Cannot deactivate template that is used by clinical assessments.");

// 2. Soft delete via IsActive flag
template.IsActive = false;
```

**Why Soft Delete?**
- Preserves historical data integrity
- Existing assessments remain valid
- Can be reactivated if needed
- Audit trail maintained

#### Question Creation (Admin Only)

```csharp
// 1. Validate template exists
var template = await _templateRepository.GetByIdAsync(dto.TemplateId);
if (template == null)
    throw new KeyNotFoundException($"Template with ID {dto.TemplateId} not found.");

// 2. Validate template is active
if (!template.IsActive)
    throw new InvalidOperationException("Cannot add questions to inactive template.");

// 3. Validate DisplayOrder uniqueness per template
if (await _questionRepository.DisplayOrderExistsAsync(dto.TemplateId, dto.DisplayOrder))
    throw new ArgumentException($"DisplayOrder {dto.DisplayOrder} already exists for this template.");

// 4. Validate OptionsJson for Radio/Dropdown
if ((dto.QuestionType == QuestionType.Dropdown || dto.QuestionType == QuestionType.Radio) 
    && string.IsNullOrWhiteSpace(dto.OptionsJson))
    throw new ArgumentException("OptionsJson is required for Dropdown and Radio question types.");
```

**DisplayOrder Purpose**:
- Controls question presentation order
- Must be unique per template
- Allows reordering without changing IDs
- Example: DisplayOrder 1, 2, 3, 4, 5

**OptionsJson Format** (for Radio/Dropdown/Checkbox):
```json
["Option 1", "Option 2", "Option 3"]
```

**QuestionType Validation**:
| Type | AnswerValue Format | OptionsJson Required |
|------|-------------------|---------------------|
| Text | Free text | No |
| Number | Numeric string | No |
| Date | ISO 8601 date | No |
| Radio | Selected option | Yes |
| Checkbox | Comma-separated selected options | Yes |
| Dropdown | Selected option | Yes |

#### Response Submission (Doctor Only)

**Validation Flow**:
```csharp
// 1. Assessment must exist
var assessment = await _repository.GetByIdAsync(assessmentId);
if (assessment == null)
    throw new KeyNotFoundException($"Assessment with ID {assessmentId} not found.");

// 2. Assessment must be Draft
if (assessment.Status != AssessmentStatus.Draft)
    throw new InvalidOperationException("Can only add responses to Draft assessments.");

// 3. Doctor must own the assessment
if (assessment.CreatedByUserId != doctorUserId)
    throw new UnauthorizedAccessException("You can only add responses to your own assessments.");

// 4. All questions must belong to template
var templateQuestions = await _questionRepository.GetByTemplateIdAsync(assessment.TemplateId);
var templateQuestionIds = templateQuestions.Select(q => q.Id).ToHashSet();

foreach (var response in responses)
{
    if (!templateQuestionIds.Contains(response.QuestionId))
        throw new ArgumentException($"Question {response.QuestionId} does not belong to template {assessment.TemplateId}.");
}

// 5. All required questions must have answers
var requiredQuestionIds = templateQuestions.Where(q => q.IsRequired).Select(q => q.Id).ToHashSet();
var answeredQuestionIds = responses.Select(r => r.QuestionId).ToHashSet();
var missingRequired = requiredQuestionIds.Except(answeredQuestionIds).ToList();

if (missingRequired.Any())
    throw new ArgumentException($"Missing required questions: {string.Join(", ", missingRequired)}");

// 6. Replace existing responses (idempotent operation)
await _responseRepository.DeleteByAssessmentIdAsync(assessmentId);
await _responseRepository.BulkInsertAsync(responseEntities);
```

**Why Delete and Re-Insert?**
- Simplifies update logic (no need to track changes)
- Ensures consistency (no orphaned responses)
- Idempotent operation (can be called multiple times)
- Atomic transaction (all or nothing)

#### Assessment Submission Validation

**Before Status Change to Submitted**:
```csharp
// Validate all required responses are present
var templateQuestions = await _questionRepository.GetByTemplateIdAsync(assessment.TemplateId);
var requiredQuestionIds = templateQuestions.Where(q => q.IsRequired).Select(q => q.Id).ToHashSet();
var responses = await _responseRepository.GetByAssessmentIdAsync(id);
var answeredQuestionIds = responses.Select(r => r.QuestionId).ToHashSet();
var missingRequired = requiredQuestionIds.Except(answeredQuestionIds).ToList();

if (missingRequired.Any())
    throw new InvalidOperationException($"Cannot submit: Missing required questions {string.Join(", ", missingRequired)}");
```

**This prevents**:
- Incomplete assessments from being submitted
- Data quality issues
- Workflow violations

### End-to-End Assessment Lifecycle

```
┌─────────────────────────────────────────────────────────────────────┐
│ PHASE 1: TEMPLATE SETUP (Admin)                                     │
└─────────────────────────────────────────────────────────────────────┘

Admin → POST /api/assessmenttemplates
        { name: "Initial Consultation", description: "First visit assessment" }
        ↓
        Template Created (Id: 1, IsActive: true)
        ↓
Admin → POST /api/assessmentquestions
        { templateId: 1, questionText: "Chief Complaint?", questionType: "Text", 
          isRequired: true, displayOrder: 1 }
        ↓
Admin → POST /api/assessmentquestions
        { templateId: 1, questionText: "Pain Level (1-10)?", questionType: "Number", 
          isRequired: true, displayOrder: 2 }
        ↓
Admin → POST /api/assessmentquestions
        { templateId: 1, questionText: "Previous Dialysis?", questionType: "Radio", 
          isRequired: true, displayOrder: 3, optionsJson: ["Yes", "No"] }
        ↓
        Template Ready with 3 Questions

┌─────────────────────────────────────────────────────────────────────┐
│ PHASE 2: ASSESSMENT CREATION (Doctor)                               │
└─────────────────────────────────────────────────────────────────────┘

Doctor → POST /api/clinicalassessments
         { patientId: 123, templateId: 1 }
         ↓
         Assessment Created (Id: 1, Status: Draft, CreatedByUserId: doctorId)

┌─────────────────────────────────────────────────────────────────────┐
│ PHASE 3: RESPONSE SUBMISSION (Doctor)                               │
└─────────────────────────────────────────────────────────────────────┘

Doctor → POST /api/clinicalassessments/1/responses
         [
           { questionId: 1, answerValue: "Chronic fatigue and nausea" },
           { questionId: 2, answerValue: "7" },
           { questionId: 3, answerValue: "No" }
         ]
         ↓
         Validation:
         ✓ Assessment exists and is Draft
         ✓ Doctor owns the assessment
         ✓ All questions belong to template 1
         ✓ All required questions (1, 2, 3) have answers
         ↓
         Responses Saved (Delete existing + Bulk insert)

┌─────────────────────────────────────────────────────────────────────┐
│ PHASE 4: ASSESSMENT SUBMISSION (Doctor)                             │
└─────────────────────────────────────────────────────────────────────┘

Doctor → POST /api/clinicalassessments/submit/1
         ↓
         Validation:
         ✓ Assessment exists
         ✓ Doctor owns the assessment
         ✓ Status is Draft
         ✓ All required questions have responses
         ↓
         Status Changed: Draft → Submitted

┌─────────────────────────────────────────────────────────────────────┐
│ PHASE 5: ASSESSMENT REVIEW (Admin)                                  │
└─────────────────────────────────────────────────────────────────────┘

Admin  → POST /api/clinicalassessments/review/1
         ↓
         Validation:
         ✓ Assessment exists
         ✓ Status is Submitted
         ↓
         Status Changed: Submitted → Reviewed
         ReviewedByUserId = adminId
         ReviewedAt = DateTime.UtcNow
```

---

## 6️⃣ Business Rule Summary

### Role vs Allowed Actions Matrix

| Action | Admin | Doctor | Nurse | Receptionist |
|--------|-------|--------|-------|--------------|
| **Authentication** |
| Register Users | ✓ | ✗ | ✗ | ✗ |
| Login | ✓ | ✓ | ✓ | ✓ |
| **Patient Management** |
| Create Patient | ✓ | ✓ | ✓ | ✓ |
| View Patients | ✓ | ✓ | ✓ | ✓ |
| Update Patient | ✓ | ✓ | ✓ | ✓ |
| Delete Patient | ✓ | ✗ | ✗ | ✗ |
| **Kidney Profile** |
| Create Profile | ✓ | ✓ | ✓ | ✗ |
| View Profile | ✓ | ✓ | ✓ | ✗ |
| Update Profile | ✓ | ✓ | ✓ | ✗ |
| Delete Profile | ✓ | ✗ | ✗ | ✗ |
| **Lab Results** |
| Create Result | ✓ | ✓ | ✓ | ✗ |
| View Results | ✓ | ✓ | ✓ | ✗ |
| Update Result | ✓ | ✓ | ✗ | ✗ |
| Delete Result | ✓ | ✗ | ✗ | ✗ |
| **Clinical Assessment** |
| Create Assessment | ✓ | ✓ | ✗ | ✗ |
| Submit Responses | ✓ | ✓ (own) | ✗ | ✗ |
| Submit Assessment | ✓ | ✓ (own) | ✗ | ✗ |
| Review Assessment | ✓ | ✗ | ✗ | ✗ |
| View Assessments | ✓ | ✓ | ✓ | ✗ |
| **Assessment Templates** |
| Create Template | ✓ | ✗ | ✗ | ✗ |
| View Templates | ✓ | ✗ | ✗ | ✗ |
| Deactivate Template | ✓ | ✗ | ✗ | ✗ |
| **Assessment Questions** |
| Create Question | ✓ | ✗ | ✗ | ✗ |
| View Questions | ✓ | ✗ | ✗ | ✗ |
| Delete Question | ✓ | ✗ | ✗ | ✗ |

### Status vs Allowed Transitions

**ClinicalAssessment Status Flow**:

| Current Status | Allowed Transition | Triggered By | Validation Required |
|----------------|-------------------|--------------|---------------------|
| Draft | → Submitted | Doctor (owner) | All required responses present |
| Draft | → Draft | Doctor (owner) | Add/update responses |
| Submitted | → Reviewed | Admin | Status = Submitted |
| Submitted | ✗ Draft | None | Cannot revert |
| Reviewed | ✗ Any | None | Final state |

**Forbidden Transitions**:
- Draft → Reviewed (must go through Submitted)
- Submitted → Draft (no rollback)
- Reviewed → Any (immutable)

### Entity Validation Constraints

| Entity | Field | Constraint | Validation Location |
|--------|-------|-----------|---------------------|
| **Patient** |
| | MRN | Unique, Required, MaxLength(20) | Service + Database |
| | Email | EmailAddress format, Required | DTO + Database |
| | PrimaryNephrologistId | Must exist, Must be Doctor role | Service |
| | State | 2 characters, Uppercase | Service |
| **KidneyProfile** |
| | PatientId | Unique (1:1), Must exist | Service + Database |
| | DialysisType | If not None, DialysisStartDate required | Service |
| | DialysisStartDate | If set, DialysisType cannot be None | Service |
| **LabResult** |
| | PatientId | Must exist | Service |
| | TestDate | Cannot be future | Service |
| | Creatinine | Range(0, 20) | DTO |
| | GFR | Range(0, 200) | DTO |
| | Potassium | Range(0, 10) | DTO |
| **ClinicalAssessment** |
| | PatientId | Must exist | Service |
| | TemplateId | Must exist | Service |
| | Status | Draft → Submitted → Reviewed | Service |
| **AssessmentTemplate** |
| | Name | Unique, Required, MaxLength(150) | Service + Database |
| | IsActive | Cannot deactivate if used | Service |
| **AssessmentQuestion** |
| | TemplateId | Must exist, Must be active | Service |
| | DisplayOrder | Unique per template | Service + Database |
| | OptionsJson | Required if Radio/Dropdown | Service |
| **AssessmentResponse** |
| | ClinicalAssessmentId | Must exist, Must be Draft | Service |
| | QuestionId | Must belong to template | Service |
| | Required Questions | All must have answers before submit | Service |

### Ownership Validation Rules

| Entity | Ownership Field | Validation Scenario | Enforced By |
|--------|----------------|---------------------|-------------|
| Patient | CreatedByUserId | Set from JWT on create | Service |
| LabResult | AddedByUserId | Set from JWT on create | Service |
| ClinicalAssessment | CreatedByUserId | Set from JWT on create, Validated on submit | Service |
| AssessmentTemplate | CreatedByUserId | Set from JWT on create | Service |

**Ownership Check Pattern**:
```csharp
if (entity.CreatedByUserId != currentUserId)
    throw new UnauthorizedAccessException("You can only modify your own records.");
```

---

## 7️⃣ Middleware Pipeline Explanation

### Execution Order (Program.cs)

```csharp
app.UseHttpsRedirection();           // 1️⃣
app.UseSerilogRequestLogging();      // 2️⃣
app.UseMiddleware<GlobalExceptionMiddleware>();  // 3️⃣
app.UseSwagger();                    // 4️⃣ (Development only)
app.UseSwaggerUI();                  // 4️⃣ (Development only)
app.UseCors(corsPolicyName);         // 5️⃣
app.UseAuthentication();             // 6️⃣
app.UseAuthorization();              // 7️⃣
app.MapControllers();                // 8️⃣
```

### Why Order Matters

**1️⃣ HTTPS Redirection** (`UseHttpsRedirection`)
- **Purpose**: Redirect HTTP requests to HTTPS
- **Why First**: Security enforcement before any processing
- **Production**: Should be enabled (`RequireHttpsMetadata = true`)
- **Development**: Can be disabled for local testing

**2️⃣ Serilog Request Logging** (`UseSerilogRequestLogging`)
- **Purpose**: Log all incoming HTTP requests
- **Why Early**: Capture all requests before exception handling
- **Logs**: Method, Path, StatusCode, Duration
- **Configuration**:
  ```csharp
  Log.Logger = new LoggerConfiguration()
      .ReadFrom.Configuration(...)
      .Enrich.FromLogContext()
      .Enrich.WithMachineName()
      .Enrich.WithThreadId()
      .CreateLogger();
  ```

**3️⃣ Global Exception Middleware** (`UseMiddleware<GlobalExceptionMiddleware>`)
- **Purpose**: Centralized exception handling
- **Why Before Controllers**: Catch all unhandled exceptions
- **Behavior**:
  ```csharp
  try
  {
      await _next(context);  // Continue pipeline
  }
  catch (Exception ex)
  {
      await HandleExceptionAsync(context, ex);
  }
  ```
- **Exception Mapping**:
  | Exception Type | HTTP Status | Message |
  |----------------|-------------|---------|
  | `KeyNotFoundException` | 404 Not Found | Exception message |
  | `UnauthorizedAccessException` | 401 Unauthorized | Exception message |
  | `ArgumentException` | 400 Bad Request | Exception message |
  | `InvalidOperationException` | 400 Bad Request | Exception message |
  | All Others | 500 Internal Server Error | "An unexpected error occurred." (Production) |

- **Response Format**:
  ```json
  {
    "success": false,
    "statusCode": 404,
    "message": "Patient with ID 999 not found.",
    "traceId": "0HN7GKQJ3K8QM:00000001",
    "details": "Stack trace..." // Development only
  }
  ```

**4️⃣ Swagger** (`UseSwagger`, `UseSwaggerUI`)
- **Purpose**: API documentation and testing interface
- **Why Before CORS**: Documentation endpoint needs to be accessible
- **Environment**: Development only
- **URL**: `/swagger/index.html`
- **JWT Integration**: Bearer token input in UI

**5️⃣ CORS** (`UseCors`)
- **Purpose**: Allow Angular app to call API from different origin
- **Why Before Authentication**: CORS preflight requests don't include auth
- **Configuration**:
  ```csharp
  policy
      .WithOrigins("http://localhost:4200")
      .AllowAnyHeader()
      .AllowAnyMethod();
  ```
- **Production**: Update origin to production Angular URL

**6️⃣ Authentication** (`UseAuthentication`)
- **Purpose**: Validate JWT token and populate `HttpContext.User`
- **Why Before Authorization**: Must identify user before checking permissions
- **Process**:
  1. Extract `Authorization: Bearer <token>` header
  2. Validate token signature
  3. Validate issuer/audience
  4. Check expiration (ClockSkew = 0)
  5. Populate `HttpContext.User.Claims`
- **Result**: `User.Identity.IsAuthenticated = true/false`

**7️⃣ Authorization** (`UseAuthorization`)
- **Purpose**: Enforce `[Authorize]` attributes and role requirements
- **Why After Authentication**: Needs `HttpContext.User` populated
- **Process**:
  1. Check if endpoint has `[Authorize]` attribute
  2. If yes, verify `User.Identity.IsAuthenticated`
  3. If role specified, check `ClaimTypes.Role` claims
  4. Allow or return 401/403
- **Result**: Request proceeds or returns Unauthorized/Forbidden

**8️⃣ Map Controllers** (`MapControllers`)
- **Purpose**: Route requests to controller actions
- **Why Last**: All middleware must run before controller execution

### Request Flow Example

```
Client → GET /api/patients
         Authorization: Bearer eyJhbGc...
         ↓
1️⃣ HTTPS Redirection → (Already HTTPS, continue)
         ↓
2️⃣ Serilog → Log: "GET /api/patients started"
         ↓
3️⃣ Global Exception Middleware → try { await _next(context); }
         ↓
4️⃣ Swagger → (Not /swagger, continue)
         ↓
5️⃣ CORS → Check origin, add CORS headers
         ↓
6️⃣ Authentication → Validate JWT, populate User claims
         ↓
7️⃣ Authorization → Check [Authorize] on PatientController
         ↓ Check required roles (Admin/Doctor/Nurse/Receptionist)
         ↓ User has Doctor role → Allow
         ↓
8️⃣ Route to PatientController.GetAll()
         ↓
         Service → Repository → Database
         ↓
         Return 200 OK with patient list
         ↓
2️⃣ Serilog → Log: "GET /api/patients completed in 45ms with status 200"
```

### Error Flow Example

```
Client → POST /api/patients
         { mrn: "MRN001", ... }  // MRN already exists
         ↓
1️⃣-7️⃣ Middleware pipeline (authentication passes)
         ↓
8️⃣ PatientController.Create()
         ↓
         PatientService.CreateAsync()
         ↓
         Check MRN uniqueness
         ↓
         throw new ArgumentException("MRN 'MRN001' already exists.");
         ↓
3️⃣ Global Exception Middleware catches exception
         ↓
         Map ArgumentException → 400 Bad Request
         ↓
         Build ErrorResponse
         ↓
         Return 400 with JSON error
         ↓
2️⃣ Serilog → Log: "POST /api/patients completed in 12ms with status 400"
```

---

## 8️⃣ Security Hardening

### Stateless JWT Architecture

**No Server-Side Sessions**:
- JWT contains all user information (claims)
- Server validates signature, doesn't store tokens
- Enables horizontal scaling without session affinity
- No session database or distributed cache needed

**Token Expiration**:
```csharp
expires: DateTime.UtcNow.AddMinutes(Convert.ToDouble(_configuration["Jwt:DurationInMinutes"]))
```
- Configurable via `appsettings.json`
- Recommended: 60-120 minutes for web apps
- Shorter for high-security scenarios

**Zero Clock Skew**:
```csharp
ClockSkew = TimeSpan.Zero
```
- Default: 5 minutes grace period
- Zero: Token expires exactly at expiration time
- Prevents token reuse after expiration

### No Cookie Authentication

**Why AddIdentityCore Instead of AddIdentity**:
```csharp
builder.Services.AddIdentityCore<ApplicationUser>(...)  // ✓ Stateless
// NOT: builder.Services.AddIdentity<ApplicationUser, IdentityRole>(...)  // ✗ Cookie-based
```

**Implications**:
- No `UseAuthentication()` cookie middleware
- No session cookies sent to client
- All authentication via `Authorization: Bearer <token>` header
- Mobile-friendly (no cookie management)

### IsActive User Validation

**ApplicationUser Model**:
```csharp
public class ApplicationUser : IdentityUser
{
    public string FullName { get; set; }
    public string? FacilityName { get; set; }
    public bool IsActive { get; set; } = true;  // ← Account status flag
}
```

**Login Validation**:
```csharp
var user = await _userManager.FindByEmailAsync(dto.Email);
if (user == null)
    return Unauthorized(new { message = "Invalid credentials." });

if (!user.IsActive)  // ← Check before generating token
    return Unauthorized(new { message = "Account is inactive." });
```

**Use Cases**:
- Temporarily disable user without deleting account
- Suspend access for terminated employees
- Maintain audit trail (user record preserved)
- Can be reactivated by Admin

### Role Seeding on Startup

**Automatic Role Creation**:
```csharp
using (var scope = app.Services.CreateScope())
{
    var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
    await RoleSeeder.SeedRolesAsync(roleManager);
}
```

**Benefits**:
- Ensures roles exist before first user registration
- Idempotent (safe to run multiple times)
- No manual database setup required
- Consistent across environments

### Admin-Only Registration

**Registration Endpoint**:
```csharp
[Authorize(Roles = AppRoles.Admin)]
[HttpPost("register")]
public async Task<IActionResult> Register([FromBody] RegisterDto dto)
```

**Security Implications**:
- Prevents self-registration
- Admin controls who gets access
- Role assignment controlled by Admin
- Reduces attack surface (no public registration)

**Default Admin Account**:
- Email: `admin@kidneycare.com`
- Password: `Admin123`
- Seeded on first startup
- **MUST BE CHANGED IN PRODUCTION**

### Ownership Checks

**Pattern**:
```csharp
if (entity.CreatedByUserId != currentUserId)
    throw new UnauthorizedAccessException("You can only modify your own records.");
```

**Applied To**:
- ClinicalAssessment submission (Doctor can only submit own)
- ClinicalAssessment response submission (Doctor can only add to own)
- Prevents privilege escalation

**Example Attack Prevented**:
```
Doctor A creates Assessment 1
Doctor B tries: POST /api/clinicalassessments/submit/1
→ Blocked: "You can only submit your own assessments."
```

### DTO Isolation

**Principle**: DTOs never expose sensitive or system-managed fields

**Examples**:

**CreatePatientDto** (Input):
- ✓ Includes: MRN, Name, Contact Info, PrimaryNephrologistId
- ✗ Excludes: CreatedByUserId, CreatedAt, IsDeleted

**UpdatePatientDto** (Input):
- ✓ Includes: Editable fields
- ✗ Excludes: MRN (immutable), CreatedByUserId, CreatedAt

**PatientResponseDto** (Output):
- ✓ Includes: All fields including audit fields
- ✗ Excludes: Sensitive fields (if any)

**Benefits**:
- Prevents mass assignment attacks
- Client cannot set system fields
- Clear contract for API consumers
- Validation at DTO level

### Password Policy

```csharp
options.Password.RequireDigit = true;
options.Password.RequireUppercase = true;
options.Password.RequireLowercase = true;
options.Password.RequireNonAlphanumeric = false;  // Special chars optional
options.Password.RequiredLength = 6;
```

**Recommendations for Production**:
- Increase `RequiredLength` to 8-12
- Enable `RequireNonAlphanumeric = true`
- Consider password history (prevent reuse)
- Implement account lockout after failed attempts

### SQL Injection Prevention

**Entity Framework Core Parameterization**:
- All queries use parameterized SQL
- LINQ queries automatically parameterized
- No raw SQL concatenation

**Example**:
```csharp
// Safe (parameterized)
var patient = await _context.Patients.FirstOrDefaultAsync(p => p.MRN == mrn);

// Unsafe (never do this)
// var sql = $"SELECT * FROM Patients WHERE MRN = '{mrn}'";
```

### HTTPS Enforcement

**Development**:
```csharp
options.RequireHttpsMetadata = false;  // Allow HTTP for local testing
```

**Production**:
```csharp
options.RequireHttpsMetadata = true;   // Enforce HTTPS
```

**Additional Hardening**:
- Use HSTS (HTTP Strict Transport Security)
- Redirect all HTTP to HTTPS
- Use valid SSL certificates

---

## 9️⃣ Clean Architecture Compliance Review

### Controllers Contain No Business Logic

**✓ Correct Pattern**:
```csharp
[HttpPost]
public async Task<IActionResult> Create([FromBody] CreatePatientDto dto)
{
    if (!ModelState.IsValid)
        return BadRequest(ModelState);

    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
    if (string.IsNullOrEmpty(userId))
        return Unauthorized(new { message = "User not authenticated." });

    var result = await _service.CreateAsync(dto);  // ← Delegate to service
    return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
}
```

**✗ Anti-Pattern (Business Logic in Controller)**:
```csharp
[HttpPost]
public async Task<IActionResult> Create([FromBody] CreatePatientDto dto)
{
    // ✗ Validation logic in controller
    var existing = await _repository.GetByMRNAsync(dto.MRN);
    if (existing != null)
        return BadRequest("MRN already exists");

    // ✗ Entity creation in controller
    var patient = new Patient { MRN = dto.MRN, ... };
    
    // ✗ Direct repository access from controller
    await _repository.CreateAsync(patient);
    
    return Ok(patient);
}
```

**Controller Responsibilities**:
- HTTP request/response handling
- ModelState validation
- JWT claims extraction
- Authorization attribute application
- Delegate to service layer
- Return appropriate HTTP status codes

### Services Contain Business Rules

**✓ Correct Pattern**:
```csharp
public async Task<PatientResponseDto> CreateAsync(CreatePatientDto dto)
{
    // Business validation
    var existingPatient = await _repository.GetByMRNAsync(dto.MRN);
    if (existingPatient != null)
        throw new ArgumentException($"MRN '{dto.MRN}' already exists.");

    // Cross-entity validation
    var doctor = await _userManager.FindByIdAsync(dto.PrimaryNephrologistId);
    if (doctor == null)
        throw new ArgumentException("Primary Nephrologist not found.");
    
    var roles = await _userManager.GetRolesAsync(doctor);
    if (!roles.Contains(AppRoles.Doctor))
        throw new ArgumentException("Primary Nephrologist must be a Doctor.");

    // Entity creation with business rules
    var patient = new Patient
    {
        MRN = dto.MRN,
        // ... map fields
        CreatedByUserId = userId,
        CreatedAt = DateTime.UtcNow,
        IsDeleted = false
    };

    // Delegate persistence
    var created = await _repository.CreateAsync(patient);

    // DTO mapping
    return MapToResponse(created);
}
```

**Service Responsibilities**:
- Business rule enforcement
- Cross-entity validation
- Ownership validation
- Status workflow management
- Entity relationship validation
- DTO ↔ Entity mapping
- Transaction coordination

### Repositories Contain Only Persistence Logic

**✓ Correct Pattern**:
```csharp
public async Task<Patient?> GetByMRNAsync(string mrn)
{
    return await _context.Patients
        .FirstOrDefaultAsync(p => p.MRN == mrn);
}

public async Task<Patient> CreateAsync(Patient patient)
{
    _context.Patients.Add(patient);
    await _context.SaveChangesAsync();
    return patient;
}

public async Task<List<LabResult>> GetByPatientIdAsync(int patientId)
{
    return await _context.LabResults
        .Where(l => l.PatientId == patientId)
        .OrderByDescending(l => l.TestDate)
        .ToListAsync();
}
```

**✗ Anti-Pattern (Business Logic in Repository)**:
```csharp
public async Task<Patient> CreateAsync(Patient patient)
{
    // ✗ Validation in repository
    if (string.IsNullOrEmpty(patient.MRN))
        throw new ArgumentException("MRN is required");

    // ✗ Business rule in repository
    var existing = await _context.Patients.FirstOrDefaultAsync(p => p.MRN == patient.MRN);
    if (existing != null)
        throw new ArgumentException("MRN already exists");

    _context.Patients.Add(patient);
    await _context.SaveChangesAsync();
    return patient;
}
```

**Repository Responsibilities**:
- Data access abstraction
- LINQ query construction
- Entity Framework DbContext operations
- Include() navigation property loading
- NO business logic
- NO validation

### DTOs Separate Domain Models

**Separation Benefits**:
1. **API Contract Stability**: Change entity without breaking API
2. **Security**: Hide sensitive fields from clients
3. **Validation**: Different rules for create vs update
4. **Versioning**: Support multiple API versions

**Example Separation**:

**Entity (Domain Model)**:
```csharp
public class Patient
{
    public int Id { get; set; }
    public string MRN { get; set; }
    public string FirstName { get; set; }
    // ... all fields
    public string CreatedByUserId { get; set; }  // System-managed
    public DateTime CreatedAt { get; set; }      // System-managed
    public bool IsDeleted { get; set; }          // System-managed
    
    // Navigation properties
    public KidneyProfile KidneyProfile { get; set; }
    public ICollection<LabResult> LabResults { get; set; }
}
```

**CreatePatientDto (Input)**:
```csharp
public class CreatePatientDto
{
    [Required] public string MRN { get; set; }
    [Required] public string FirstName { get; set; }
    // ... user-provided fields only
    // ✗ No CreatedByUserId (set from JWT)
    // ✗ No CreatedAt (set by system)
    // ✗ No IsDeleted (set by system)
    // ✗ No navigation properties
}
```

**PatientResponseDto (Output)**:
```csharp
public class PatientResponseDto
{
    public int Id { get; set; }
    public string FirstName { get; set; }
    // ... all fields client needs
    public DateTime CreatedAt { get; set; }  // ✓ Include for display
    // ✗ No navigation properties (avoid circular references)
}
```

### No Circular Dependencies

**Dependency Flow**:
```
Controllers → Services → Repositories → DbContext
     ↓            ↓            ↓
   DTOs        Entities     Entities
```

**Rules**:
- Controllers depend on Services (not Repositories)
- Services depend on Repositories (not Controllers)
- Repositories depend on DbContext (not Services)
- No layer depends on layers above it

**Dependency Injection Enforcement**:
```csharp
public class PatientController : ControllerBase
{
    private readonly IPatientService _service;  // ✓ Service interface
    // NOT: private readonly IPatientRepository _repository;  // ✗ Skip layer

    public PatientController(IPatientService service)
    {
        _service = service;
    }
}
```

**Interface-Based Dependencies**:
- All dependencies injected via interfaces
- Enables unit testing (mock interfaces)
- Loose coupling between layers
- Easy to swap implementations

---

## 🔟 Testing Strategy

### Manual Swagger Testing Flow

**1. Access Swagger UI**:
- Navigate to `https://localhost:7065/swagger/index.html`
- All API endpoints visible with documentation

**2. Authentication Flow**:
```
Step 1: Login as Admin
POST /api/auth/login
{
  "email": "admin@kidneycare.com",
  "password": "Admin123"
}
→ Copy JWT token from response

Step 2: Authorize in Swagger
Click "Authorize" button (top right)
Enter: Bearer <paste_token_here>
Click "Authorize"
→ All subsequent requests include token

Step 3: Verify Token
GET /api/patient
→ Should return 200 OK (authorized)
→ Without token: 401 Unauthorized
```

**3. Role-Based Testing Steps**:

**Admin Role Testing**:
```
✓ POST /api/auth/register (Create Doctor user)
✓ POST /api/assessmenttemplates (Create template)
✓ POST /api/assessmentquestions (Add questions)
✓ PATCH /api/assessmenttemplates/deactivate/{id}
✓ POST /api/clinicalassessments/review/{id}
✓ DELETE /api/patient/{id}
```

**Doctor Role Testing**:
```
1. Login as Doctor
2. POST /api/patient (Create patient)
3. POST /api/kidneyprofiles (Create profile)
4. POST /api/labresults (Add lab result)
5. POST /api/clinicalassessments (Create assessment)
6. POST /api/clinicalassessments/{id}/responses (Add responses)
7. POST /api/clinicalassessments/submit/{id} (Submit assessment)
8. Try POST /api/clinicalassessments/review/{id} → Should fail (403 Forbidden)
```

**Nurse Role Testing**:
```
1. Login as Nurse
2. GET /api/patient (View patients)
3. POST /api/kidneyprofiles (Create profile)
4. POST /api/labresults (Add lab result)
5. Try PUT /api/labresults/{id} → Should fail (403 Forbidden)
6. Try POST /api/clinicalassessments → Should fail (403 Forbidden)
```

**Receptionist Role Testing**:
```
1. Login as Receptionist
2. POST /api/patient (Create patient)
3. GET /api/patient (View patients)
4. PUT /api/patient/{id} (Update patient)
5. Try POST /api/kidneyprofiles → Should fail (403 Forbidden)
6. Try GET /api/labresults/patient/{id} → Should fail (403 Forbidden)
```

### Validation Failure Testing

**Test Invalid Data**:

**1. MRN Uniqueness**:
```
POST /api/patient
{ "mrn": "MRN001", ... }
→ 201 Created

POST /api/patient
{ "mrn": "MRN001", ... }
→ 400 Bad Request: "MRN 'MRN001' already exists."
```

**2. Invalid PrimaryNephrologistId**:
```
POST /api/patient
{ "primaryNephrologistId": "invalid-id", ... }
→ 400 Bad Request: "Primary Nephrologist not found."

POST /api/patient
{ "primaryNephrologistId": "<nurse-id>", ... }
→ 400 Bad Request: "Primary Nephrologist must be a Doctor."
```

**3. Lab Result Range Validation**:
```
POST /api/labresults
{ "creatinine": 25, ... }
→ 400 Bad Request: "The field Creatinine must be between 0 and 20."
```

**4. Future TestDate**:
```
POST /api/labresults
{ "testDate": "2030-01-01", ... }
→ 400 Bad Request: "TestDate cannot be in the future."
```

**5. Kidney Profile Duplicate**:
```
POST /api/kidneyprofiles
{ "patientId": 1, ... }
→ 201 Created

POST /api/kidneyprofiles
{ "patientId": 1, ... }
→ 400 Bad Request: "Patient 1 already has a kidney profile."
```

**6. DialysisType Validation**:
```
POST /api/kidneyprofiles
{ "dialysisType": "Hemodialysis", "dialysisStartDate": null }
→ 400 Bad Request: "DialysisStartDate is required when DialysisType is not None."
```

**7. Assessment Status Workflow**:
```
POST /api/clinicalassessments
→ Status: Draft

POST /api/clinicalassessments/submit/{id}
→ Status: Submitted

POST /api/clinicalassessments/submit/{id} (again)
→ 400 Bad Request: "Assessment has already been submitted."
```

**8. Required Responses Validation**:
```
POST /api/clinicalassessments/{id}/responses
[{ "questionId": 1, "answerValue": "Yes" }]
→ Missing required question 2

POST /api/clinicalassessments/submit/{id}
→ 400 Bad Request: "Cannot submit: Missing required questions 2"
```

### Edge Case Testing

**1. Ownership Validation**:
```
Doctor A creates Assessment 1
Login as Doctor B
POST /api/clinicalassessments/submit/1
→ 401 Unauthorized: "You can only submit your own assessments."
```

**2. Template Deactivation**:
```
POST /api/assessmenttemplates
→ Template 1 created

POST /api/clinicalassessments
{ "templateId": 1 }
→ Assessment created

PATCH /api/assessmenttemplates/deactivate/1
→ 400 Bad Request: "Cannot deactivate template that is used by clinical assessments."
```

**3. DisplayOrder Uniqueness**:
```
POST /api/assessmentquestions
{ "templateId": 1, "displayOrder": 1 }
→ 201 Created

POST /api/assessmentquestions
{ "templateId": 1, "displayOrder": 1 }
→ 400 Bad Request: "DisplayOrder 1 already exists for this template."
```

**4. Inactive Template**:
```
PATCH /api/assessmenttemplates/deactivate/1
→ Template 1 deactivated

POST /api/assessmentquestions
{ "templateId": 1, ... }
→ 400 Bad Request: "Cannot add questions to inactive template."
```

**5. Question Belongs to Template**:
```
POST /api/clinicalassessments
{ "templateId": 1 }
→ Assessment 1 created

POST /api/clinicalassessments/1/responses
[{ "questionId": 999, "answerValue": "Yes" }]
→ 400 Bad Request: "Question 999 does not belong to template 1."
```

**6. IsActive User Check**:
```
Admin deactivates Doctor user
Login as Doctor
→ 401 Unauthorized: "Account is inactive."
```

**7. Token Expiration**:
```
Login → Get token
Wait for token expiration (DurationInMinutes)
GET /api/patient
→ 401 Unauthorized (ClockSkew = 0, no grace period)
```

### Test Data Setup Script

**Recommended Test Flow**:
```
1. Login as Admin (admin@kidneycare.com / Admin123)

2. Register Test Users:
   POST /api/auth/register
   - Doctor: doctor@test.com / Doctor123 / Role: Doctor
   - Nurse: nurse@test.com / Nurse123 / Role: Nurse
   - Receptionist: receptionist@test.com / Receptionist123 / Role: Receptionist

3. Create Assessment Template:
   POST /api/assessmenttemplates
   { "name": "Initial Consultation", "description": "First visit" }

4. Add Questions:
   POST /api/assessmentquestions
   - Question 1: "Chief Complaint?" (Text, Required, DisplayOrder: 1)
   - Question 2: "Pain Level?" (Number, Required, DisplayOrder: 2)
   - Question 3: "Previous Dialysis?" (Radio, Required, DisplayOrder: 3, Options: ["Yes", "No"])

5. Login as Doctor

6. Create Patient:
   POST /api/patient
   { "mrn": "MRN001", "firstName": "John", "lastName": "Doe", 
     "primaryNephrologistId": "<doctor-id>", ... }

7. Create Kidney Profile:
   POST /api/kidneyprofiles
   { "patientId": 1, "ckdStage": "Stage3", "dialysisType": "None" }

8. Add Lab Results:
   POST /api/labresults
   { "patientId": 1, "testDate": "2025-02-01", "creatinine": 2.5, "gfr": 45, ... }

9. Create Clinical Assessment:
   POST /api/clinicalassessments
   { "patientId": 1, "templateId": 1 }

10. Submit Responses:
    POST /api/clinicalassessments/1/responses
    [
      { "questionId": 1, "answerValue": "Fatigue and nausea" },
      { "questionId": 2, "answerValue": "7" },
      { "questionId": 3, "answerValue": "No" }
    ]

11. Submit Assessment:
    POST /api/clinicalassessments/submit/1

12. Login as Admin

13. Review Assessment:
    POST /api/clinicalassessments/review/1
```

---

## 1️⃣1️⃣ Production Readiness Assessment

### Scalability Readiness

**✓ Strengths**:

1. **Stateless Architecture**:
   - JWT-based authentication (no server-side sessions)
   - Horizontal scaling without session affinity
   - Load balancer can distribute requests to any instance
   - No sticky sessions required

2. **Database Connection Pooling**:
   - Entity Framework Core manages connection pool
   - Configurable via connection string
   - Efficient resource utilization

3. **Async/Await Pattern**:
   - All I/O operations are asynchronous
   - Non-blocking database calls
   - Better thread pool utilization
   - Higher throughput under load

4. **Repository Pattern**:
   - Easy to add caching layer
   - Can implement read replicas
   - Separation allows performance optimization

**⚠️ Considerations**:

1. **Database Indexes**:
   - ✓ Indexes on foreign keys (PatientId, TemplateId, etc.)
   - ✓ Unique indexes (MRN, Email, PatientId in KidneyProfile)
   - ⚠️ Consider composite indexes for common queries
   - ⚠️ Monitor query performance and add indexes as needed

2. **Caching Strategy**:
   - ⚠️ No caching implemented yet
   - Consider: Redis for distributed caching
   - Cache candidates: Templates, Questions, User roles
   - Implement cache invalidation strategy

3. **Database Connection String**:
   - ⚠️ Configure connection pool size for production
   - Example: `Max Pool Size=100;Min Pool Size=10`
   - Monitor connection pool exhaustion

4. **API Rate Limiting**:
   - ⚠️ Not implemented
   - Consider: AspNetCoreRateLimit package
   - Protect against abuse and DDoS

### Security Posture

**✓ Implemented**:

1. **Authentication & Authorization**:
   - ✓ JWT with signature validation
   - ✓ Role-based access control
   - ✓ ClockSkew = 0 (no token grace period)
   - ✓ Ownership validation

2. **Input Validation**:
   - ✓ DTO validation attributes
   - ✓ ModelState validation
   - ✓ Business rule validation in services
   - ✓ SQL injection prevention (EF Core parameterization)

3. **Error Handling**:
   - ✓ Global exception middleware
   - ✓ No stack traces in production
   - ✓ Structured logging with Serilog

4. **Data Protection**:
   - ✓ DeleteBehavior.Restrict (referential integrity)
   - ✓ Soft delete (IsDeleted flag)
   - ✓ Audit fields (CreatedByUserId, CreatedAt)

**⚠️ Recommendations**:

1. **HTTPS Enforcement**:
   - ⚠️ Set `RequireHttpsMetadata = true` in production
   - ⚠️ Implement HSTS (HTTP Strict Transport Security)
   - ⚠️ Use valid SSL certificates

2. **Password Policy**:
   - ⚠️ Increase `RequiredLength` to 8-12
   - ⚠️ Enable `RequireNonAlphanumeric = true`
   - ⚠️ Implement account lockout after failed attempts
   - ⚠️ Add password history (prevent reuse)

3. **Sensitive Data**:
   - ⚠️ Encrypt SSN at rest (consider Always Encrypted)
   - ⚠️ Mask sensitive data in logs
   - ⚠️ Implement data retention policies

4. **API Security**:
   - ⚠️ Implement request size limits
   - ⚠️ Add CORS whitelist for production origins
   - ⚠️ Consider API versioning strategy
   - ⚠️ Implement request throttling

5. **Monitoring & Alerting**:
   - ⚠️ Set up Application Insights or similar
   - ⚠️ Monitor failed login attempts
   - ⚠️ Alert on unusual activity patterns
   - ⚠️ Track API performance metrics

### Extension Capability

**✓ Extensible Design**:

1. **Dynamic Assessment Engine**:
   - ✓ Runtime template configuration
   - ✓ No code changes for new assessments
   - ✓ Flexible question types
   - ✓ Easy to add new question types

2. **Clean Architecture**:
   - ✓ Clear layer separation
   - ✓ Interface-based dependencies
   - ✓ Easy to add new modules
   - ✓ Minimal coupling

3. **Repository Pattern**:
   - ✓ Easy to swap data sources
   - ✓ Can add caching layer
   - ✓ Can implement CQRS pattern

4. **DTO Pattern**:
   - ✓ API contract stability
   - ✓ Easy to version APIs
   - ✓ Can support multiple API versions

**🚀 Extension Points**:

1. **New Modules**:
   - Follow existing pattern: Controller → Service → Repository
   - Add to DI container in Program.cs
   - Configure relationships in ApplicationDbContext
   - Example: Appointments, Medications, Billing

2. **New Roles**:
   - Add to AppRoles constants
   - Seed in RoleSeeder
   - Apply to controller endpoints
   - Example: Pharmacist, Lab Technician

3. **New Question Types**:
   - Add to QuestionType enum
   - Update validation in AssessmentQuestionService
   - Frontend handles rendering
   - Example: File Upload, Signature, Multi-Select

4. **Notification System**:
   - Add INotificationService interface
   - Implement email/SMS providers
   - Inject into services
   - Trigger on status changes

### What Remains Before Production

**Critical (Must Have)**:

1. **Security Hardening**:
   - [ ] Change default admin password
   - [ ] Set `RequireHttpsMetadata = true`
   - [ ] Implement HSTS
   - [ ] Strengthen password policy
   - [ ] Add account lockout
   - [ ] Encrypt sensitive data (SSN)

2. **Configuration Management**:
   - [ ] Move secrets to Azure Key Vault or AWS Secrets Manager
   - [ ] Remove hardcoded connection strings
   - [ ] Environment-specific appsettings
   - [ ] Secure JWT signing key

3. **Database**:
   - [ ] Run migrations on production database
   - [ ] Set up database backups
   - [ ] Configure connection pool for production load
   - [ ] Implement database monitoring

4. **Logging & Monitoring**:
   - [ ] Configure Serilog sinks (Application Insights, Seq, etc.)
   - [ ] Set up health check endpoints
   - [ ] Implement performance monitoring
   - [ ] Configure alerting

5. **Testing**:
   - [ ] Unit tests for services
   - [ ] Integration tests for repositories
   - [ ] End-to-end API tests
   - [ ] Load testing

**Important (Should Have)**:

1. **Performance**:
   - [ ] Implement caching strategy
   - [ ] Add database query optimization
   - [ ] Configure CDN for static assets
   - [ ] Implement response compression

2. **Resilience**:
   - [ ] Add retry policies (Polly)
   - [ ] Implement circuit breakers
   - [ ] Add health checks
   - [ ] Configure graceful shutdown

3. **Documentation**:
   - [ ] API documentation (Swagger descriptions)
   - [ ] Deployment guide
   - [ ] Operations runbook
   - [ ] Disaster recovery plan

4. **Compliance**:
   - [ ] HIPAA compliance review
   - [ ] Data retention policies
   - [ ] Audit log implementation
   - [ ] Privacy policy enforcement

**Nice to Have**:

1. **Developer Experience**:
   - [ ] Docker containerization
   - [ ] CI/CD pipeline
   - [ ] Automated testing in pipeline
   - [ ] Infrastructure as Code (Terraform/ARM)

2. **Observability**:
   - [ ] Distributed tracing
   - [ ] Metrics dashboard
   - [ ] Log aggregation
   - [ ] Performance profiling

---

## 1️⃣2️⃣ Future Enhancements

### Angular Dynamic Form Rendering

**Concept**: Frontend dynamically renders assessment forms based on template configuration.

**Implementation**:
```typescript
// Fetch template and questions
GET /api/assessmenttemplates/{id}
GET /api/assessmentquestions/template/{id}

// Render form based on QuestionType
switch (question.questionType) {
  case 'Text': return <input type="text" />
  case 'Number': return <input type="number" />
  case 'Date': return <input type="date" />
  case 'Radio': return <radio-group options={question.optionsJson} />
  case 'Dropdown': return <select options={question.optionsJson} />
  case 'Checkbox': return <checkbox-group options={question.optionsJson} />
}

// Submit responses
POST /api/clinicalassessments/{id}/responses
```

**Benefits**:
- No frontend code changes for new assessments
- Admin configures forms via API
- Consistent validation rules
- Reusable form components

**Backend Support**:
- ✓ Already implemented
- ✓ Template CRUD endpoints
- ✓ Question CRUD endpoints
- ✓ Response submission endpoint
- ✓ Validation logic in place

### Risk Scoring Engine

**Concept**: Calculate patient risk scores based on lab results, CKD stage, and assessment responses.

**Implementation**:
```csharp
public interface IRiskScoringService
{
    Task<RiskScore> CalculateRiskAsync(int patientId);
}

public class RiskScore
{
    public int PatientId { get; set; }
    public RiskLevel Level { get; set; }  // Low, Medium, High, Critical
    public decimal Score { get; set; }    // 0-100
    public List<RiskFactor> Factors { get; set; }
    public DateTime CalculatedAt { get; set; }
}

public class RiskFactor
{
    public string Name { get; set; }
    public string Description { get; set; }
    public decimal Weight { get; set; }
}
```

**Risk Factors**:
- GFR < 15: Critical risk
- Potassium > 6: High risk
- Hemoglobin < 10: Medium risk
- CKD Stage 5: High risk
- Missed dialysis sessions: High risk
- Assessment responses (pain level, symptoms)

**Benefits**:
- Proactive patient management
- Prioritize high-risk patients
- Early intervention
- Trend analysis

### Template Versioning

**Concept**: Support multiple versions of assessment templates for historical data integrity.

**Implementation**:
```csharp
public class AssessmentTemplate
{
    public int Id { get; set; }
    public string Name { get; set; }
    public int Version { get; set; }  // ← Add version
    public int? ParentTemplateId { get; set; }  // ← Link to previous version
    public bool IsActive { get; set; }
    public bool IsLatestVersion { get; set; }  // ← Flag latest
}

// Create new version
POST /api/assessmenttemplates/{id}/version
→ Creates copy with Version++
→ Marks new version as IsLatestVersion
→ Old version remains for historical assessments
```

**Benefits**:
- Historical assessments remain valid
- Can compare responses across versions
- Audit trail of template changes
- Gradual rollout of new templates

### Audit Tracking

**Concept**: Comprehensive audit log of all data changes.

**Implementation**:
```csharp
public class AuditLog
{
    public int Id { get; set; }
    public string EntityName { get; set; }  // "Patient", "LabResult", etc.
    public int EntityId { get; set; }
    public string Action { get; set; }  // "Create", "Update", "Delete"
    public string UserId { get; set; }
    public DateTime Timestamp { get; set; }
    public string OldValues { get; set; }  // JSON
    public string NewValues { get; set; }  // JSON
    public string IpAddress { get; set; }
}

// Implement via EF Core interceptors
public class AuditInterceptor : SaveChangesInterceptor
{
    public override async ValueTask<InterceptionResult<int>> SavingChangesAsync(...)
    {
        // Capture changes before save
        // Log to AuditLog table
    }
}
```

**Benefits**:
- Complete change history
- Compliance (HIPAA audit requirements)
- Troubleshooting
- Security investigation

### Reporting Layer

**Concept**: Generate clinical reports and analytics.

**Reports**:
1. **Patient Summary Report**:
   - Demographics
   - Kidney profile
   - Recent lab results
   - Assessment history

2. **Lab Trends Report**:
   - GFR trend over time
   - Creatinine trend
   - Comparison to normal ranges

3. **Assessment Completion Report**:
   - Pending assessments
   - Completion rates by doctor
   - Average time to review

4. **Risk Dashboard**:
   - High-risk patients
   - Risk score distribution
   - Intervention recommendations

**Implementation**:
```csharp
public interface IReportingService
{
    Task<PatientSummaryReport> GeneratePatientSummaryAsync(int patientId);
    Task<LabTrendsReport> GenerateLabTrendsAsync(int patientId, DateTime startDate, DateTime endDate);
    Task<byte[]> ExportToPdfAsync(IReport report);
}
```

**Technologies**:
- Report generation: iTextSharp, QuestPDF
- Charts: Chart.js, Plotly
- Export: PDF, Excel, CSV

### Notification System

**Concept**: Automated notifications for critical events.

**Notification Triggers**:
1. **Lab Result Alerts**:
   - GFR < 15: Notify doctor immediately
   - Potassium > 6: Critical alert
   - Abnormal values: Warning notification

2. **Assessment Reminders**:
   - Pending assessments: Remind doctor
   - Overdue reviews: Escalate to admin
   - Submission confirmation: Notify patient

3. **Appointment Reminders**:
   - Upcoming dialysis session
   - Scheduled consultation
   - Missed appointment alert

**Implementation**:
```csharp
public interface INotificationService
{
    Task SendEmailAsync(string to, string subject, string body);
    Task SendSmsAsync(string phoneNumber, string message);
    Task SendPushNotificationAsync(string userId, string title, string message);
}

// Trigger in service layer
public async Task<LabResultResponseDto> CreateAsync(CreateLabResultDto dto, string userId)
{
    // ... create lab result
    
    if (labResult.GFR < 15)
    {
        await _notificationService.SendEmailAsync(
            patient.PrimaryNephrologist.Email,
            "Critical GFR Alert",
            $"Patient {patient.FirstName} {patient.LastName} has GFR of {labResult.GFR}"
        );
    }
    
    return result;
}
```

**Technologies**:
- Email: SendGrid, AWS SES
- SMS: Twilio, AWS SNS
- Push: Firebase Cloud Messaging, SignalR

---

## ✅ Architecture Validation Checklist

### No Flows Broken

- ✓ Patient registration → Kidney profile → Lab results → Assessment workflow intact
- ✓ Authentication → Authorization → Controller → Service → Repository flow maintained
- ✓ JWT generation → Token validation → Claims extraction working
- ✓ Status workflow (Draft → Submitted → Reviewed) enforced
- ✓ Ownership validation preventing unauthorized access
- ✓ All CRUD operations functional across modules

### Architecture Consistent

- ✓ All controllers follow same pattern (no business logic)
- ✓ All services enforce business rules consistently
- ✓ All repositories handle only data access
- ✓ All DTOs separate from domain models
- ✓ All modules use dependency injection
- ✓ All exceptions handled by GlobalExceptionMiddleware
- ✓ All audit fields set programmatically (CreatedByUserId, CreatedAt)

### All Modules Documented

- ✓ Patient Module: Flow, rules, validation, authorization
- ✓ KidneyProfile Module: 1:1 relationship, dialysis validation
- ✓ LabResult Module: Precision, ranges, AddedByUserId
- ✓ ClinicalAssessment Module: Status workflow, ownership
- ✓ Dynamic Assessment Engine: Templates, questions, responses, lifecycle
- ✓ Authentication & Authorization: JWT, roles, claims, seeding

### All Relationships Documented

- ✓ Patient → PrimaryNephrologist (M:1)
- ✓ Patient → KidneyProfile (1:1)
- ✓ Patient → LabResults (1:M)
- ✓ Patient → ClinicalAssessments (1:M)
- ✓ LabResult → AddedByUser (M:1)
- ✓ ClinicalAssessment → Template (M:1)
- ✓ ClinicalAssessment → CreatedByUser (M:1)
- ✓ ClinicalAssessment → Responses (1:M)
- ✓ AssessmentTemplate → Questions (1:M)
- ✓ AssessmentQuestion → Responses (1:M)
- ✓ DeleteBehavior.Restrict rationale explained
- ✓ Indexes and unique constraints documented

### Security Model Documented

- ✓ Stateless JWT architecture
- ✓ No cookie authentication
- ✓ Role-based authorization (Admin, Doctor, Nurse, Receptionist)
- ✓ ClaimTypes.NameIdentifier usage
- ✓ Ownership validation pattern
- ✓ IsActive user validation
- ✓ Admin-only registration
- ✓ Zero clock skew
- ✓ DTO isolation
- ✓ Password policy
- ✓ SQL injection prevention
- ✓ HTTPS enforcement recommendations

---

## 📞 Support & Contact

For questions or issues regarding this architecture:

**Development Team**: Integrated Kidney Care API Team  
**Documentation Version**: 1.0  
**Last Updated**: February 2025  
**Framework**: ASP.NET Core 8.0  
**Database**: SQL Server  

---

**End of Documentation**
