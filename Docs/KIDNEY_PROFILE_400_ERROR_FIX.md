# Kidney Profile 400 Error Fix

## Error
```
POST https://localhost:7065/api/kidneyprofiles 400 (Bad Request)
```

## Root Cause
HTTP 400 (Bad Request) indicates validation failure. The frontend and backend enum values were mismatched.

### Enum Mismatch

**Frontend (Incorrect)**:
```typescript
export enum CKDStage {
  Stage1 = 0,  // ❌ Wrong
  Stage2 = 1,
  Stage3a = 2, // ❌ Doesn't exist in backend
  Stage3b = 3, // ❌ Doesn't exist in backend
  Stage4 = 4,
  Stage5 = 5
}
```

**Backend (Correct)**:
```csharp
public enum CKDStage
{
    Stage1 = 1,  // ✓ Starts at 1
    Stage2 = 2,
    Stage3 = 3,  // ✓ Single Stage3
    Stage4 = 4,
    Stage5 = 5
}
```

### Issues Identified
1. Frontend CKDStage started at 0, backend starts at 1
2. Frontend had Stage3a and Stage3b, backend only has Stage3
3. EnumUtils display mapping used wrong values (0-5 instead of 1-5)

## Solution Applied

### 1. Fixed Frontend Enum
**File**: `kidney-profile.models.ts`
```typescript
export enum CKDStage {
  Stage1 = 1,  // ✓ Now matches backend
  Stage2 = 2,
  Stage3 = 3,  // ✓ Removed 3a/3b
  Stage4 = 4,
  Stage5 = 5
}
```

### 2. Updated HTML Dropdown
**File**: `patient-detail.page.html`
- Removed `<option [value]="CKDStage.Stage3a">Stage 3a</option>`
- Removed `<option [value]="CKDStage.Stage3b">Stage 3b</option>`
- Added `<option [value]="CKDStage.Stage3">Stage 3</option>`

### 3. Fixed EnumUtils Display Mapping
**File**: `enum.utils.ts`
```typescript
// Before
const stages: { [key: number]: string } = {
  0: 'Stage 1',  // ❌ Wrong
  1: 'Stage 2',
  2: 'Stage 3a', // ❌ Wrong
  3: 'Stage 3b', // ❌ Wrong
  4: 'Stage 4',
  5: 'Stage 5'
};

// After
const stages: { [key: number]: string } = {
  1: 'Stage 1',  // ✓ Correct
  2: 'Stage 2',
  3: 'Stage 3',  // ✓ Correct
  4: 'Stage 4',
  5: 'Stage 5'
};
```

## Files Modified
1. `Frontend/patregui/src/app/core/models/kidney-profile.models.ts` - Fixed enum values
2. `Frontend/patregui/src/app/features/patients/patient-detail/patient-detail.page.html` - Updated dropdown options
3. `Frontend/patregui/src/app/core/utils/enum.utils.ts` - Fixed display mapping

## Backend DTO Validation
```csharp
public class CreateKidneyProfileDto
{
    [Required]
    public int PatientId { get; set; }
    
    [Required]
    public CKDStage CKDStage { get; set; }  // Must be 1-5
    
    [Required]
    public DialysisType DialysisType { get; set; }  // Must be 0-2
    
    public DateTime? DialysisStartDate { get; set; }
    
    [MaxLength(250)]
    public string? PrimaryDiagnosis { get; set; }
    
    public string? Notes { get; set; }
}
```

## Result
Kidney profile creation now works correctly:
- Frontend sends CKDStage values 1-5 (matching backend)
- Backend validation passes
- Profile is created successfully
- Display shows correct stage labels
