# Create Clinical Assessment - Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                    PATIENT DETAIL PAGE                              │
│                  (Clinical Assessments Tab)                         │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ Doctor clicks
                              │ "Create Assessment"
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    CREATE ASSESSMENT MODAL                          │
│                                                                     │
│  1. Modal Opens                                                     │
│     └─> loadTemplates() called                                      │
│         └─> GET /api/assessmenttemplates                            │
│             └─> Filter isActive = true                              │
│                                                                     │
│  2. Loading State                                                   │
│     ┌─────────────────────────────────┐                            │
│     │  Loading templates...           │                            │
│     └─────────────────────────────────┘                            │
│                                                                     │
│  3. Templates Loaded                                                │
│     ┌─────────────────────────────────┐                            │
│     │ Assessment Template *           │                            │
│     │ ┌─────────────────────────────┐ │                            │
│     │ │ Select Template         ▼   │ │                            │
│     │ │ - Initial Assessment        │ │                            │
│     │ │ - Follow-up Assessment      │ │                            │
│     │ └─────────────────────────────┘ │                            │
│     └─────────────────────────────────┘                            │
│                                                                     │
│  4. OR No Templates                                                 │
│     ┌─────────────────────────────────┐                            │
│     │ ⚠ No active templates available │                            │
│     └─────────────────────────────────┘                            │
│                                                                     │
│  [Cancel]  [Create] ← Disabled until template selected             │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ Doctor selects template
                              │ and clicks "Create"
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    DUPLICATE CHECK LOGIC                            │
│                                                                     │
│  Check existing assessments for:                                    │
│  - Same templateId                                                  │
│  - Status = Draft                                                   │
│                                                                     │
│  ┌─────────────────┐              ┌─────────────────┐              │
│  │ Draft Found?    │─── YES ───>  │ Show Alert      │              │
│  └─────────────────┘              │ "Draft Already  │              │
│         │                         │  Exists"        │              │
│         NO                        └─────────────────┘              │
│         │                                 │                        │
│         ▼                                 │                        │
│  ┌─────────────────┐                     │                        │
│  │ Create New      │                     │                        │
│  │ Assessment      │                     │                        │
│  └─────────────────┘                     │                        │
│         │                                 │                        │
│         │ POST /api/clinicalassessments   │                        │
│         │ { patientId, templateId }       │                        │
│         │                                 │                        │
│         ▼                                 ▼                        │
│  ┌─────────────────────────────────────────────┐                  │
│  │ Navigate to Assessment Engine               │                  │
│  │ /clinical-assessments/:id                   │                  │
│  └─────────────────────────────────────────────┘                  │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    ASSESSMENT ENGINE PAGE                           │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ Initial Assessment                          [Draft]         │   │
│  │ ← Back to Patient                                           │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  Created At: 12/20/2024 10:30 AM                                   │
│  Created By: Dr. Smith                                             │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ 1. What is the patient's primary complaint? *               │   │
│  │    ┌─────────────────────────────────────────────────────┐  │   │
│  │    │ Enter your answer                                   │  │   │
│  │    └─────────────────────────────────────────────────────┘  │   │
│  │                                                             │   │
│  │ 2. Pain level (1-10)? *                                     │   │
│  │    ┌─────────────────────────────────────────────────────┐  │   │
│  │    │ Enter a number                                      │  │   │
│  │    └─────────────────────────────────────────────────────┘  │   │
│  │                                                             │   │
│  │ 3. Symptoms present?                                        │   │
│  │    ○ Fatigue                                                │   │
│  │    ○ Nausea                                                 │   │
│  │    ○ Shortness of breath                                    │   │
│  │                                                             │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  [Save Responses]                                                   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

## State Flow

```
IDLE
  │
  ├─> openAssessmentModal()
  │     └─> showAssessmentModal = true
  │         templatesLoading = true
  │         loadTemplates()
  │
  ├─> Templates Loaded
  │     └─> templatesLoading = false
  │         availableTemplates = [...]
  │
  ├─> Template Selected
  │     └─> assessmentForm.valid = true
  │         Create button enabled
  │
  ├─> Create Clicked
  │     └─> creatingAssessment = true
  │         Check for duplicate draft
  │           ├─> Draft exists: Show alert → Navigate to existing
  │           └─> No draft: POST API → Navigate to new
  │
  └─> Modal Closed
        └─> showAssessmentModal = false
            assessmentForm.reset()
            availableTemplates = []
            creatingAssessment = false
```

## Error Handling

```
┌─────────────────────────────────────────┐
│ Template Loading Failed                 │
│ ├─> Show SweetAlert error               │
│ ├─> availableTemplates = []             │
│ └─> templatesLoading = false            │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ Assessment Creation Failed              │
│ ├─> Show SweetAlert error               │
│ ├─> creatingAssessment = false          │
│ └─> Modal stays open                    │
└─────────────────────────────────────────┘
```

## Role-Based Access

```
┌─────────────────────────────────────────┐
│ Doctor Role                             │
│ ├─> Can see "Create Assessment" button  │
│ ├─> Can create new assessments          │
│ ├─> Can edit draft assessments          │
│ └─> Can submit assessments              │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ Admin Role                              │
│ ├─> Cannot create assessments           │
│ ├─> Can review submitted assessments    │
│ └─> Can view all assessments            │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ Nurse Role                              │
│ ├─> Cannot create assessments           │
│ └─> Can view assessments                │
└─────────────────────────────────────────┘
```
