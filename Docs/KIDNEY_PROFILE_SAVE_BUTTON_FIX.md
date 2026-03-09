# Kidney Profile Save Button Fix

## Issue
The "Save" button in the kidney profile modal was disabled even when all required fields were filled.

## Root Cause
The form fields were initialized with empty strings `''` for enum fields (ckdStage and dialysisType), but the enum values are numeric (0, 1, 2, etc.).

### Problem Details
1. Form initialization used: `ckdStage: ['', Validators.required]`
2. Enum values: `CKDStage.Stage1 = 0`, `DialysisType.None = 0`
3. The comparison `type === DialysisType.None` was comparing string `''` to number `0`, which always failed
4. This caused the dialysisStartDate validation to not work correctly

## Validations in Kidney Profile Form

### Required Fields
1. **CKD Stage** - Always required
2. **Dialysis Type** - Always required
3. **Primary Diagnosis** - Always required
4. **Dialysis Start Date** - Required ONLY when Dialysis Type is NOT "None"

### Optional Fields
1. **Notes** - Optional text field

## Solution Applied

### Changed Form Initialization
```typescript
// Before
ckdStage: ['', Validators.required],
dialysisType: ['', Validators.required],

// After
ckdStage: [null, Validators.required],
dialysisType: [null, Validators.required],
```

### Improved Comparison Logic
```typescript
// Before
if (type === DialysisType.None) {

// After
if (type == DialysisType.None || type === null || type === '') {
```

## How to Create Kidney Profile

1. Navigate to patient detail page
2. Click "Kidney Profile" tab
3. Click "Create Profile" button
4. Fill in required fields:
   - Select CKD Stage (Stage 1-5)
   - Select Dialysis Type (None, Hemodialysis, or Peritoneal Dialysis)
   - If Dialysis Type is NOT "None", select Dialysis Start Date
   - Enter Primary Diagnosis
   - Optionally add Notes
5. Click "Save" button (now enabled when all required fields are valid)

## File Modified
- `Frontend/patregui/src/app/features/patients/patient-detail/patient-detail.page.ts`

## Result
The save button now correctly enables when:
- CKD Stage is selected
- Dialysis Type is selected
- Primary Diagnosis is entered
- Dialysis Start Date is entered (only if Dialysis Type is not "None")
