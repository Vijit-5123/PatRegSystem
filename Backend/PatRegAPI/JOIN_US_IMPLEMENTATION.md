# Join Us Application System - Implementation Summary

## Overview
Implemented a lightweight Join Us application system that stores healthcare professional applications in a JSON file instead of a database. This keeps the feature isolated and temporary until admin reviews.

---

## Files Created

### 1. Model
- **Models/Applications/UserApplication.cs**
  - Properties: Id, FullName, Email, Phone, RoleRequested, LicenseNumber, YearsOfExperience, Organization, Motivation, Status, CreatedAt
  - Enum: ApplicationStatus (Pending, Approved, Rejected)

### 2. DTOs
- **DTOs/Applications/CreateApplicationDto.cs**
  - Input DTO with validation attributes
  - All fields from frontend form

- **DTOs/Applications/ApplicationResponseDto.cs**
  - Output DTO matching UserApplication model

### 3. Storage
- **Storage/applications.json**
  - Initialized with empty array []
  - Thread-safe read/write operations

### 4. Service Layer
- **Services/Interfaces/IApplicationService.cs**
  - Methods: GetAllAsync, CreateAsync, ApproveAsync, RejectAsync, DeleteAsync

- **Services/Implementations/ApplicationService.cs**
  - Uses System.Text.Json for serialization
  - Thread-safe file operations using SemaphoreSlim
  - Reads/writes to applications.json
  - Maps between model and DTO

### 5. Controller
- **Controllers/ApplicationsController.cs**
  - Route: api/applications
  - POST (Public - AllowAnonymous)
  - GET, PUT approve/reject, DELETE (Admin only)

### 6. Configuration
- **Program.cs** - Added service registration:
  ```csharp
  builder.Services.AddScoped<IApplicationService, ApplicationService>();
  ```

---

## JSON Storage Logic

### Thread Safety
- Uses `SemaphoreSlim` to ensure only one thread accesses the file at a time
- Prevents race conditions during concurrent requests

### File Operations
1. **Read**: Deserialize JSON → List<UserApplication>
2. **Write**: Serialize List<UserApplication> → JSON with indentation
3. **Create**: Read → Add → Write
4. **Update Status**: Read → Find → Modify → Write
5. **Delete**: Read → Remove → Write

### File Location
```
PatRegAPI/Storage/applications.json
```

---

## API Endpoints

### 1. Submit Application (Public)
```http
POST /api/applications
Content-Type: application/json

{
  "fullName": "Dr. John Smith",
  "email": "john.smith@hospital.com",
  "phone": "555-0123",
  "roleRequested": "Doctor",
  "licenseNumber": "MD123456",
  "yearsOfExperience": 10,
  "organization": "City Hospital",
  "motivation": "I want to help CKD patients"
}
```

**Response (201 Created):**
```json
{
  "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "fullName": "Dr. John Smith",
  "email": "john.smith@hospital.com",
  "phone": "555-0123",
  "roleRequested": "Doctor",
  "licenseNumber": "MD123456",
  "yearsOfExperience": 10,
  "organization": "City Hospital",
  "motivation": "I want to help CKD patients",
  "status": 0,
  "createdAt": "2026-03-06T10:30:00Z"
}
```

### 2. Get All Applications (Admin Only)
```http
GET /api/applications
Authorization: Bearer {admin-jwt-token}
```

**Response (200 OK):**
```json
[
  {
    "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    "fullName": "Dr. John Smith",
    "email": "john.smith@hospital.com",
    "phone": "555-0123",
    "roleRequested": "Doctor",
    "licenseNumber": "MD123456",
    "yearsOfExperience": 10,
    "organization": "City Hospital",
    "motivation": "I want to help CKD patients",
    "status": 0,
    "createdAt": "2026-03-06T10:30:00Z"
  }
]
```

### 3. Approve Application (Admin Only)
```http
PUT /api/applications/{id}/approve
Authorization: Bearer {admin-jwt-token}
```

**Response (204 No Content)**

### 4. Reject Application (Admin Only)
```http
PUT /api/applications/{id}/reject
Authorization: Bearer {admin-jwt-token}
```

**Response (204 No Content)**

### 5. Delete Application (Admin Only)
```http
DELETE /api/applications/{id}
Authorization: Bearer {admin-jwt-token}
```

**Response (204 No Content)**

---

## Example applications.json Content

```json
[
  {
    "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    "fullName": "Dr. John Smith",
    "email": "john.smith@hospital.com",
    "phone": "555-0123",
    "roleRequested": "Doctor",
    "licenseNumber": "MD123456",
    "yearsOfExperience": 10,
    "organization": "City Hospital",
    "motivation": "I want to help CKD patients",
    "status": 0,
    "createdAt": "2026-03-06T10:30:00.000Z"
  },
  {
    "id": "7cb92f45-8829-5673-c4gd-3d074g77bgb7",
    "fullName": "Nurse Jane Doe",
    "email": "jane.doe@clinic.com",
    "phone": "555-0456",
    "roleRequested": "Nurse",
    "licenseNumber": "RN789012",
    "yearsOfExperience": 5,
    "organization": "Community Clinic",
    "motivation": "Passionate about nephrology care",
    "status": 1,
    "createdAt": "2026-03-05T14:20:00.000Z"
  }
]
```

---

## Application Status Values

- **0** = Pending (Default)
- **1** = Approved
- **2** = Rejected

---

## Workflow

1. **User submits form** → POST /api/applications (No auth)
2. **Application stored** → applications.json with status = Pending
3. **Admin views applications** → GET /api/applications
4. **Admin approves** → PUT /api/applications/{id}/approve
5. **Admin creates user account** → Uses existing User creation endpoint

---

## Safety Features

✅ No database modifications
✅ Isolated from existing modules
✅ Thread-safe file operations
✅ Global exception middleware handles errors
✅ Validation on all inputs
✅ Admin-only access for management
✅ Public endpoint for submissions

---

## Testing

### Test Public Submission
```bash
curl -X POST https://localhost:7065/api/applications \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test Doctor",
    "email": "test@example.com",
    "phone": "555-1234",
    "roleRequested": "Doctor",
    "licenseNumber": "TEST123",
    "yearsOfExperience": 5,
    "organization": "Test Hospital"
  }'
```

### Test Admin Get All
```bash
curl -X GET https://localhost:7065/api/applications \
  -H "Authorization: Bearer {your-admin-token}"
```

---

## Next Steps

1. Build and run the API
2. Test public submission endpoint
3. Connect Angular frontend Join Us form
4. Create admin UI to view/manage applications
5. Implement user creation flow after approval

---

## Notes

- JSON file is created automatically if it doesn't exist
- File is stored in `Storage/applications.json`
- All operations are logged via existing Serilog configuration
- Errors are handled by GlobalExceptionMiddleware
- No changes to existing authentication or authorization
