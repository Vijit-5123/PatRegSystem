# Kidney Profile Validation Error Fix

## Error Response
```json
{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
  "title": "One or more validation errors occurred.",
  "status": 400,
  "errors": {
    "dto": ["The dto field is required."],
    "$.ckdStage": ["The JSON value could not be converted to PatRegAPI.Models.Enums.CKDStage."]
  }
}
```

## Root Causes

### 1. Missing PatientId in Payload
The API service was adding `patientId` to the payload, but the component wasn't including it initially.

### 2. Enum Values Not Converted to Numbers
Form values from select dropdowns are strings, but the backend expects numeric enum values.

**Form Value**: `"1"` (string)
**Backend Expects**: `1` (number)

### 3. Undefined vs Null
Frontend was sending `undefined` for optional fields, but backend expects `null`.

## Solution Applied

### Fixed saveKidneyProfile Method

**Before**:
```typescript
const payload: CreateKidneyProfileDto | UpdateKidneyProfileDto = {
  ckdStage: formValue.ckdStage,  // String from form
  dialysisType: formValue.dialysisType,  // String from form
  dialysisStartDate: formValue.dialysisStartDate || undefined,
  primaryDiagnosis: formValue.primaryDiagnosis,
  notes: formValue.notes || undefined
};
```

**After**:
```typescript
const payload: any = {
  patientId: this.patient()!.id,  // ✓ Include patientId
  ckdStage: +formValue.ckdStage,  // ✓ Convert to number
  dialysisType: +formValue.dialysisType,  // ✓ Convert to number
  dialysisStartDate: formValue.dialysisStartDate || null,  // ✓ Use null
  primaryDiagnosis: formValue.primaryDiagnosis,
  notes: formValue.notes || null  // ✓ Use null
};

if (this.isEditMode()) {
  delete payload.patientId;  // ✓ Remove for update
}
```

## Key Changes

1. **Added patientId**: Included in create payload
2. **Converted enums to numbers**: Used `+` operator to convert string to number
3. **Changed undefined to null**: Backend expects null for optional fields
4. **Removed patientId for update**: Only needed for create operation

## Backend DTO Requirements

```csharp
public class CreateKidneyProfileDto
{
    [Required]
    public int PatientId { get; set; }  // Required
    
    [Required]
    public CKDStage CKDStage { get; set; }  // Numeric enum (1-5)
    
    [Required]
    public DialysisType DialysisType { get; set; }  // Numeric enum (0-2)
    
    public DateTime? DialysisStartDate { get; set; }  // Nullable
    
    [MaxLength(250)]
    public string? PrimaryDiagnosis { get; set; }  // Nullable
    
    public string? Notes { get; set; }  // Nullable
}
```

## File Modified
- `Frontend/patregui/src/app/features/patients/patient-detail/patient-detail.page.ts`

## Result
Kidney profile creation now works correctly:
- PatientId is included in the payload
- Enum values are sent as numbers
- Optional fields use null instead of undefined
- Backend validation passes successfully
