import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PatientApiService } from '../../../core/services/patient-api.service';
import { KidneyProfileApiService } from '../../../core/services/kidney-profile-api.service';
import { LabResultsApiService } from '../../../core/services/lab-results-api.service';
import { ClinicalAssessmentApiService } from '../../../core/services/clinical-assessment-api.service';
import { AssessmentTemplateApiService, AssessmentTemplateDto } from '../../../core/services/assessment-template-api.service';
import { AuthService } from '../../../core/services/auth.service';
import { AppRoles } from '../../../core/constants/app-roles';
import { PatientResponseDto } from '../../../core/models/patient-response.dto';
import { KidneyProfileResponseDto, CKDStage, DialysisType, CreateKidneyProfileDto, UpdateKidneyProfileDto } from '../../../core/models/kidney-profile.models';
import { LabResultResponseDto, CreateLabResultDto, UpdateLabResultDto } from '../../../core/models/lab-results.models';
import { ClinicalAssessmentResponseDto, CreateClinicalAssessmentDto, AssessmentStatus } from '../../../core/models/clinical-assessment.models';
import { Gender } from '../../../core/models/gender.enum';
import { EnumUtils } from '../../../core/utils/enum.utils';
import Swal from 'sweetalert2';

import { InsuranceTabComponent } from './components/insurance-tab/insurance-tab.component';
import { LabMethodModalComponent, LabEntryMethod } from '../components/lab-method-modal/lab-method-modal.component';
import { UploadLabModalComponent } from '../components/upload-lab-modal/upload-lab-modal.component';
import { LabUploadResponse } from '../../../core/services/lab-upload.service';

type TabType = 'demographics' | 'kidney' | 'labs' | 'assessments' | 'insurance';

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InsuranceTabComponent, LabMethodModalComponent, UploadLabModalComponent],
  templateUrl: './patient-detail.page.html',
  styleUrls: ['./patient-detail.page.scss']
})
export class PatientDetailPage implements OnInit {
  patient = signal<PatientResponseDto | null>(null);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string>('');
  activeTab = signal<TabType>('demographics');

  kidneyProfile = signal<KidneyProfileResponseDto | null>(null);
  kidneyLoading = signal<boolean>(false);
  kidneyError = signal<string>('');
  showKidneyModal = signal<boolean>(false);
  isEditMode = signal<boolean>(false);
  kidneyForm!: FormGroup;

  labResults = signal<LabResultResponseDto[]>([]);
  labLoading = signal<boolean>(false);
  labError = signal<string>('');
  showLabModal = signal<boolean>(false);
  isLabEditMode = signal<boolean>(false);
  labForm!: FormGroup;
  editingLabId = signal<number | null>(null);

  assessments = signal<ClinicalAssessmentResponseDto[]>([]);
  assessmentLoading = signal<boolean>(false);
  assessmentError = signal<string>('');
  showAssessmentModal = signal<boolean>(false);
  assessmentForm!: FormGroup;
  availableTemplates = signal<AssessmentTemplateDto[]>([]);
  templatesLoading = signal<boolean>(false);
  creatingAssessment = signal<boolean>(false);

  // AI Lab Upload signals
  showMethodModal = signal<boolean>(false);
  showUploadModal = signal<boolean>(false);

  CKDStage = CKDStage;
  DialysisType = DialysisType;
  AppRoles = AppRoles;
  AssessmentStatus = AssessmentStatus;
  maxDate = new Date().toISOString().split('T')[0];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private patientApiService: PatientApiService,
    private kidneyProfileApiService: KidneyProfileApiService,
    private labResultsApiService: LabResultsApiService,
    private clinicalAssessmentApiService: ClinicalAssessmentApiService,
    private assessmentTemplateApiService: AssessmentTemplateApiService,
    public authService: AuthService,
    private fb: FormBuilder
  ) {
    this.initKidneyForm();
    this.initLabForm();
    this.initAssessmentForm();
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadPatient(+id);
    } else {
      this.errorMessage.set('Invalid patient ID');
    }
  }

  loadPatient(id: number): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.patientApiService.getPatientById(id).subscribe({
      next: (data) => {
        this.patient.set(data);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Failed to load patient details');
        this.isLoading.set(false);
        console.error(error);
      }
    });
  }

  setActiveTab(tab: TabType): void {
    this.activeTab.set(tab);
    
    if (!this.patient()) return;
    
    if (tab === 'kidney' && !this.kidneyProfile() && !this.kidneyLoading()) {
      this.loadKidneyProfile();
    }
    
    if (tab === 'labs' && this.labResults().length === 0 && !this.labLoading()) {
      this.loadLabResults();
    }
    
    if (tab === 'assessments' && this.assessments().length === 0 && !this.assessmentLoading()) {
      this.loadAssessments();
    }
  }

  initKidneyForm(): void {
    this.kidneyForm = this.fb.group({
      ckdStage: [null, Validators.required],
      dialysisType: [null, Validators.required],
      dialysisStartDate: [''],
      primaryDiagnosis: ['', Validators.required],
      notes: ['']
    });

    this.kidneyForm.get('dialysisType')?.valueChanges.subscribe(type => {
      const dateControl = this.kidneyForm.get('dialysisStartDate');
      if (type == DialysisType.None || type === null || type === '') {
        dateControl?.clearValidators();
        dateControl?.setValue('');
      } else {
        dateControl?.setValidators(Validators.required);
      }
      dateControl?.updateValueAndValidity();
    });
  }

  loadKidneyProfile(): void {
    console.log('Loading Kidney Profile API');
    const patientId = this.patient()?.id;
    if (!patientId) return;

    this.kidneyLoading.set(true);
    this.kidneyError.set('');

    this.kidneyProfileApiService.getByPatientId(patientId).subscribe({
      next: (data) => {
        this.kidneyProfile.set(data);
        this.kidneyLoading.set(false);
      },
      error: (error) => {
        if (error.status === 404) {
          this.kidneyProfile.set(null);
        } else {
          this.kidneyError.set('Failed to load kidney profile');
        }
        this.kidneyLoading.set(false);
      }
    });
  }

  openKidneyModal(editMode: boolean = false): void {
    this.isEditMode.set(editMode);
    if (editMode && this.kidneyProfile()) {
      const profile = this.kidneyProfile()!;
      this.kidneyForm.patchValue({
        ckdStage: profile.ckdStage,
        dialysisType: profile.dialysisType,
        dialysisStartDate: profile.dialysisStartDate || '',
        primaryDiagnosis: profile.primaryDiagnosis,
        notes: profile.notes || ''
      });
    } else {
      this.kidneyForm.reset();
    }
    this.showKidneyModal.set(true);
  }

  closeKidneyModal(): void {
    this.showKidneyModal.set(false);
    this.kidneyForm.reset();
  }

  saveKidneyProfile(): void {
    if (this.kidneyForm.invalid) return;

    const formValue = this.kidneyForm.value;
    const payload: any = {
      patientId: this.patient()!.id,
      ckdStage: +formValue.ckdStage,
      dialysisType: +formValue.dialysisType,
      dialysisStartDate: formValue.dialysisStartDate || null,
      primaryDiagnosis: formValue.primaryDiagnosis,
      notes: formValue.notes || null
    };

    if (this.isEditMode()) {
      delete payload.patientId;
      this.kidneyProfileApiService.update(this.kidneyProfile()!.id, payload).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Profile Updated',
            timer: 2000,
            showConfirmButton: false
          });
          this.closeKidneyModal();
          this.loadKidneyProfile();
        },
        error: (error: any) => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to save kidney profile'
          });
          console.error(error);
        }
      });
    } else {
      this.kidneyProfileApiService.create(this.patient()!.id, payload).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Profile Created',
            timer: 2000,
            showConfirmButton: false
          });
          this.closeKidneyModal();
          this.loadKidneyProfile();
        },
        error: (error: any) => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to save kidney profile'
          });
          console.error(error);
        }
      });
    }
  }

  deleteKidneyProfile(): void {
    if (!this.kidneyProfile()) return;

    Swal.fire({
      title: 'Delete Kidney Profile?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        this.kidneyProfileApiService.delete(this.kidneyProfile()!.id).subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: 'Deleted',
              timer: 2000,
              showConfirmButton: false
            });
            this.kidneyProfile.set(null);
          },
          error: (error: any) => {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Failed to delete kidney profile'
            });
            console.error(error);
          }
        });
      }
    });
  }

  getCKDStageDisplay(stage: number): string {
    return EnumUtils.getCKDStageDisplay(stage);
  }

  getDialysisTypeDisplay(type: number): string {
    return EnumUtils.getDialysisTypeDisplay(type);
  }

  getGenderDisplay(gender: number): string {
    return EnumUtils.getGenderDisplay(gender);
  }

  initLabForm(): void {
    const today = new Date().toISOString().split('T')[0];
    this.labForm = this.fb.group({
      testDate: ['', [Validators.required]],
      creatinine: ['', [Validators.min(0), Validators.max(20)]],
      gfr: ['', [Validators.min(0), Validators.max(200)]],
      bun: ['', [Validators.min(0), Validators.max(200)]],
      potassium: ['', [Validators.min(0), Validators.max(10)]],
      hemoglobin: ['', [Validators.min(0), Validators.max(25)]],
      albumin: ['', [Validators.min(0), Validators.max(10)]]
    });
  }

  loadLabResults(): void {
    console.log('Loading Lab Results API');
    const patientId = this.patient()?.id;
    if (!patientId) return;

    this.labLoading.set(true);
    this.labError.set('');

    this.labResultsApiService.getByPatientId(patientId).subscribe({
      next: (data) => {
        this.labResults.set(data);
        this.labLoading.set(false);
      },
      error: (error) => {
        this.labError.set('Failed to load lab results');
        this.labLoading.set(false);
        console.error(error);
      }
    });
  }

  openLabModal(editMode: boolean = false, labResult?: LabResultResponseDto): void {
    if (!editMode) {
      // For new lab results, show method selection modal
      this.showMethodModal.set(true);
      return;
    }

    // For editing existing lab results, go directly to the form
    this.isLabEditMode.set(editMode);
    if (editMode && labResult) {
      this.editingLabId.set(labResult.id);
      this.labForm.patchValue({
        testDate: labResult.testDate.split('T')[0],
        creatinine: labResult.creatinine ?? '',
        gfr: labResult.gfr ?? '',
        bun: labResult.bun ?? '',
        potassium: labResult.potassium ?? '',
        hemoglobin: labResult.hemoglobin ?? '',
        albumin: labResult.albumin ?? ''
      });
    }
    this.showLabModal.set(true);
  }

  closeLabModal(): void {
    this.showLabModal.set(false);
    this.labForm.reset();
    this.editingLabId.set(null);
  }

  saveLabResult(): void {
    if (this.labForm.invalid) return;

    const formValue = this.labForm.value;
    const testDate = new Date(formValue.testDate);
    if (testDate > new Date()) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid Date',
        text: 'Test date cannot be in the future'
      });
      return;
    }

    const payload: CreateLabResultDto | UpdateLabResultDto = {
      testDate: formValue.testDate,
      creatinine: formValue.creatinine || undefined,
      gfr: formValue.gfr || undefined,
      bun: formValue.bun || undefined,
      potassium: formValue.potassium || undefined,
      hemoglobin: formValue.hemoglobin || undefined,
      albumin: formValue.albumin || undefined
    };

    if (this.isLabEditMode()) {
      this.labResultsApiService.update(this.editingLabId()!, payload).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Lab Result Updated',
            timer: 2000,
            showConfirmButton: false
          });
          this.closeLabModal();
          this.loadLabResults();
        },
        error: (error: any) => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to update lab result'
          });
          console.error(error);
        }
      });
    } else {
      const createPayload: CreateLabResultDto = {
        ...payload,
        patientId: this.patient()!.id
      };
      this.labResultsApiService.create(createPayload).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Lab Result Added',
            timer: 2000,
            showConfirmButton: false
          });
          this.closeLabModal();
          this.loadLabResults();
        },
        error: (error: any) => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to add lab result'
          });
          console.error(error);
        }
      });
    }
  }

  deleteLabResult(id: number): void {
    Swal.fire({
      title: 'Delete Lab Result?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        this.labResultsApiService.delete(id).subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: 'Deleted',
              timer: 2000,
              showConfirmButton: false
            });
            this.loadLabResults();
          },
          error: (error: any) => {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Failed to delete lab result'
            });
            console.error(error);
          }
        });
      }
    });
  }

  formatNumber(value: number | undefined | null): string {
    return value != null ? value.toFixed(2) : 'N/A';
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  initAssessmentForm(): void {
    this.assessmentForm = this.fb.group({
      templateId: ['', Validators.required]
    });
  }

  loadAssessments(): void {
    console.log('Loading Assessments API');
    const patientId = this.patient()?.id;
    if (!patientId) return;

    this.assessmentLoading.set(true);
    this.assessmentError.set('');

    this.clinicalAssessmentApiService.getByPatientId(patientId).subscribe({
      next: (data) => {
        this.assessments.set(data);
        this.assessmentLoading.set(false);
      },
      error: (error) => {
        this.assessmentError.set('Failed to load assessments');
        this.assessmentLoading.set(false);
        console.error(error);
      }
    });
  }

  openAssessmentModal(): void {
    this.assessmentForm.reset();
    this.availableTemplates.set([]);
    this.showAssessmentModal.set(true);
    this.loadTemplates();
  }

  loadTemplates(): void {
    this.templatesLoading.set(true);
    this.assessmentTemplateApiService.getAll().subscribe({
      next: (templates) => {
        this.availableTemplates.set(templates.filter(t => t.isActive));
        this.templatesLoading.set(false);
      },
      error: (error) => {
        console.error('Failed to load templates:', error);
        this.availableTemplates.set([]);
        this.templatesLoading.set(false);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to load templates'
        });
      }
    });
  }

  closeAssessmentModal(): void {
    this.showAssessmentModal.set(false);
    this.assessmentForm.reset();
    this.availableTemplates.set([]);
    this.creatingAssessment.set(false);
  }

  createAssessment(): void {
    if (this.assessmentForm.invalid || this.creatingAssessment()) return;

    const selectedTemplateId = +this.assessmentForm.value.templateId;
    
    // Check for existing draft
    const existingDraft = this.assessments().find(
      a => a.templateId === selectedTemplateId && a.status === AssessmentStatus.Draft
    );

    if (existingDraft) {
      Swal.fire({
        icon: 'info',
        title: 'Draft Already Exists',
        text: 'Opening existing draft assessment.',
        timer: 2000,
        showConfirmButton: false
      });
      this.closeAssessmentModal();
      this.router.navigate(['/app/clinical-assessments', existingDraft.id]);
      return;
    }

    this.creatingAssessment.set(true);

    const payload: CreateClinicalAssessmentDto = {
      patientId: this.patient()!.id,
      templateId: selectedTemplateId
    };

    this.clinicalAssessmentApiService.create(payload).subscribe({
      next: (response) => {
        this.closeAssessmentModal();
        this.router.navigate(['/app/clinical-assessments', response.id]);
      },
      error: (error: any) => {
        this.creatingAssessment.set(false);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to create assessment'
        });
        console.error(error);
      }
    });
  }

  submitAssessment(id: number): void {
    Swal.fire({
      title: 'Submit Assessment?',
      text: 'Once submitted, you cannot edit this assessment.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, submit',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        this.clinicalAssessmentApiService.submit(id).subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: 'Submitted',
              timer: 2000,
              showConfirmButton: false
            });
            this.loadAssessments();
          },
          error: (error: any) => {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Failed to submit assessment'
            });
            console.error(error);
          }
        });
      }
    });
  }

  reviewAssessment(id: number): void {
    Swal.fire({
      title: 'Review Assessment?',
      text: 'Mark this assessment as reviewed.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, review',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        this.clinicalAssessmentApiService.review(id).subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: 'Reviewed',
              timer: 2000,
              showConfirmButton: false
            });
            this.loadAssessments();
          },
          error: (error: any) => {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Failed to review assessment'
            });
            console.error(error);
          }
        });
      }
    });
  }

  canSubmitAssessment(assessment: ClinicalAssessmentResponseDto): boolean {
    return assessment.status === AssessmentStatus.Draft &&
           this.authService.hasRole(AppRoles.Doctor) &&
           assessment.createdBy === this.authService.getUsername();
  }

  canReviewAssessment(assessment: ClinicalAssessmentResponseDto): boolean {
    return assessment.status === AssessmentStatus.Submitted &&
           this.authService.hasRole(AppRoles.Admin);
  }

  getAssessmentStatusDisplay(status: number): string {
    return EnumUtils.getAssessmentStatusDisplay(status);
  }

  getAssessmentStatusClass(status: number): string {
    return EnumUtils.getAssessmentStatusClass(status);
  }

  openAssessment(id: number): void {
    this.router.navigate(['/app/clinical-assessments', id]);
  }

  goBack(): void {
    this.router.navigate(['/app/patients']);
  }

  // AI Lab Upload Methods
  onMethodSelected(method: LabEntryMethod): void {
    this.showMethodModal.set(false);
    
    if (method === 'upload') {
      this.showUploadModal.set(true);
    } else {
      // Manual entry - open the regular lab form
      this.isLabEditMode.set(false);
      this.editingLabId.set(null);
      this.labForm.reset();
      this.showLabModal.set(true);
    }
  }

  onMethodModalCancel(): void {
    this.showMethodModal.set(false);
  }

  onUploadSuccess(response: LabUploadResponse): void {
    this.showUploadModal.set(false);
    
    // Defensive logging for debugging
    console.log('AI Upload Response:', response);
    console.log('Extracted Lab Values:', response?.labValues);
    
    // Validate response shape
    if (!response || !response.labValues) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Invalid response format from AI service'
      });
      return;
    }
    
    const labValues = response.labValues;
    
    // Prepare the form for manual entry with AI-extracted values
    this.isLabEditMode.set(false);
    this.editingLabId.set(null);
    this.labForm.reset();
    
    // Set today's date only if the field is empty
    if (!this.labForm.value.testDate) {
      this.labForm.patchValue({
        testDate: new Date().toISOString().split('T')[0]
      });
    }
    
    // Patch the form with AI-extracted values
    // Using ?? (nullish coalescing) instead of || to preserve zero values
    this.labForm.patchValue({
      creatinine: labValues.creatinine ?? '',
      gfr: labValues.egfr ?? '',
      bun: labValues.bun ?? '',
      potassium: labValues.potassium ?? '',
      hemoglobin: labValues.hemoglobin ?? '',
      albumin: labValues.albumin ?? ''
    });
    
    // Show the lab form with pre-filled values
    this.showLabModal.set(true);
    
    // Show success message
    Swal.fire({
      icon: 'success',
      title: 'Lab Values Extracted',
      text: 'AI has extracted lab values from your document. Please review and save.',
      timer: 3000,
      showConfirmButton: false
    });
  }

  onUploadCancel(): void {
    this.showUploadModal.set(false);
  }
}
