# Kidney Profile 405 Error Fix

## Error
```
Failed to load resource: the server responded with a status of 405 ()
HttpErrorResponse
```

## Root Cause
HTTP 405 means "Method Not Allowed". The frontend was calling the wrong endpoint.

### Mismatch Details
**Frontend (Incorrect)**:
```typescript
POST /api/kidneyprofiles/patient/{patientId}
```

**Backend (Actual)**:
```csharp
[HttpPost]
POST /api/kidneyprofiles
```

The backend expects `patientId` in the request body (DTO), not in the URL path.

## Backend DTO Structure
```csharp
public class CreateKidneyProfileDto
{
    [Required]
    public int PatientId { get; set; }  // Required in body
    
    [Required]
    public CKDStage CKDStage { get; set; }
    
    [Required]
    public DialysisType DialysisType { get; set; }
    
    public DateTime? DialysisStartDate { get; set; }
    
    [MaxLength(250)]
    public string? PrimaryDiagnosis { get; set; }
    
    public string? Notes { get; set; }
}
```

## Solution Applied

### Fixed Frontend API Service
**Before**:
```typescript
create(patientId: number, payload: CreateKidneyProfileDto): Observable<KidneyProfileResponseDto> {
  return this.http.post<KidneyProfileResponseDto>(`${this.baseUrl}/patient/${patientId}`, payload)
    .pipe(catchError(this.handleError));
}
```

**After**:
```typescript
create(patientId: number, payload: CreateKidneyProfileDto): Observable<KidneyProfileResponseDto> {
  const createPayload = { ...payload, patientId };
  return this.http.post<KidneyProfileResponseDto>(`${this.baseUrl}`, createPayload)
    .pipe(catchError(this.handleError));
}
```

## Changes Made
1. Changed endpoint from `${this.baseUrl}/patient/${patientId}` to `${this.baseUrl}`
2. Added `patientId` to the payload: `{ ...payload, patientId }`

## File Modified
- `Frontend/patregui/src/app/core/services/kidney-profile-api.service.ts`

## Result
Kidney profile creation now works correctly:
- Frontend calls `POST /api/kidneyprofiles`
- Request body includes `patientId` along with other fields
- Backend receives and processes the request successfully
