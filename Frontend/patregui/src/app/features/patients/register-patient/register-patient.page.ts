import { Component, OnInit, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { debounceTime, distinctUntilChanged, filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { UiButtonComponent } from '../../../shared/components/ui-button/ui-button.component';
import { StepBasicInfoComponent } from './components/step-basic-info/step-basic-info.component';
import { StepAddressComponent } from './components/step-address/step-address.component';
import { StepEmergencyContactComponent } from './components/step-emergency-contact/step-emergency-contact.component';
import { PatientApiService } from '../../../core/services/patient-api.service';
import { UserApiService, DoctorDto } from '../../../core/services/user-api.service';
import { CreatePatientDto } from '../../../core/models/create-patient.dto';
import { UpdatePatientDto } from '../../../core/models/update-patient.dto';
import { Gender } from '../../../core/models/gender.enum';
import { MaritalStatus } from '../../../core/models/marital-status.enum';
import { PatientValidators } from '../../../core/validators/patient.validators';
import { US_STATES } from '../../../core/constants/us-states';

@Component({
  selector: 'app-register-patient',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UiButtonComponent,
    StepBasicInfoComponent,
    StepAddressComponent,
    StepEmergencyContactComponent
  ],
  templateUrl: './register-patient.page.html',
  styleUrls: ['./register-patient.page.scss']
})
export class RegisterPatientPage implements OnInit, OnDestroy {
  currentStep = 0;
  steps = ['Basic Info', 'Address', 'Emergency Contact'];
  isSubmitting = false;
  isEditMode = signal<boolean>(false);
  patientId = signal<number | null>(null);
  isZipLoading = signal<boolean>(false);
  zipLookupError = signal<string>('');
  doctors = signal<DoctorDto[]>([]);

  patientForm: FormGroup;
  private destroy$ = new Subject<void>();
  private cityManuallyEdited = false;

  usStates = US_STATES;

  genderOptions = [
    { label: 'Male', value: Gender.Male },
    { label: 'Female', value: Gender.Female },
    { label: 'Other', value: Gender.Other }
  ];

  maritalStatusOptions = [
    { label: 'Single', value: MaritalStatus.Single },
    { label: 'Married', value: MaritalStatus.Married },
    { label: 'Divorced', value: MaritalStatus.Divorced },
    { label: 'Widowed', value: MaritalStatus.Widowed },
    { label: 'Separated', value: MaritalStatus.Separated }
  ];

  constructor(
    private fb: FormBuilder,
    private patientApiService: PatientApiService,
    private userApiService: UserApiService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.patientForm = this.fb.group({
      basicInfo: this.fb.group({
        firstName: ['', [Validators.required, PatientValidators.noWhitespaceValidator()]],
        middleName: [''],
        lastName: ['', [Validators.required, PatientValidators.noWhitespaceValidator()]],
        dateOfBirth: ['', [
          Validators.required,
          PatientValidators.futureDateValidator(),
          PatientValidators.ageRangeValidator()
        ]],
        gender: ['', Validators.required],
        race: ['', Validators.required],
        primaryNephrologistId: ['', Validators.required],
        maritalStatus: [''],
        ssn: ['', PatientValidators.ssnFormatValidator()],
        email: ['', [
          Validators.required,
          Validators.email
        ]],
        mobilePhone: ['', [
          Validators.required,
          PatientValidators.phoneFormatValidator()
        ]],
        homePhone: ['', PatientValidators.phoneFormatValidator()]
      }),
      address: this.fb.group({
        street: ['', [Validators.required, PatientValidators.noWhitespaceValidator()]],
        city: ['', [Validators.required, PatientValidators.noWhitespaceValidator()]],
        state: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]],
        zipCode: ['', [
          Validators.required,
          PatientValidators.zipCodeFormatValidator()
        ]]
      }),
      insurance: this.fb.group({
        emergencyContactName: [''],
        emergencyContactPhone: ['', PatientValidators.phoneFormatValidator()],
        emergencyRelationship: ['']
      })
    });
  }

  ngOnInit(): void {
    this.loadDoctors();
    
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.patientId.set(Number(id));
      this.loadPatient(Number(id));
    }

    this.setupZipCodeAutofill();
  }

  loadDoctors(): void {
    this.userApiService.getDoctors().subscribe({
      next: (doctors) => {
        this.doctors.set(doctors);
      },
      error: (error) => {
        console.error('Failed to load doctors:', error);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupZipCodeAutofill(): void {
    const cityControl = this.addressForm.get('city');
    
    cityControl?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.cityManuallyEdited = true;
      });

    this.addressForm.get('zipCode')?.valueChanges
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        filter(zip => zip && zip.length === 5),
        takeUntil(this.destroy$)
      )
      .subscribe(zip => {
        this.lookupZip(zip);
      });
  }

  private lookupZip(zip: string): void {
    this.isZipLoading.set(true);
    this.zipLookupError.set('');
    this.cityManuallyEdited = false;

    this.patientApiService.fetchCityStateByZip(zip)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (result) => {
          this.isZipLoading.set(false);
          if (result) {
            this.addressForm.patchValue({
              city: result.city,
              state: result.state
            }, { emitEvent: false });
            this.cityManuallyEdited = false;
          } else {
            this.zipLookupError.set('Unable to auto-detect city for this ZIP');
          }
        },
        error: () => {
          this.isZipLoading.set(false);
          this.zipLookupError.set('Unable to auto-detect city for this ZIP');
        },
        complete: () => {
          this.isZipLoading.set(false);
        }
      });
  }

  loadPatient(id: number): void {
    this.patientApiService.getPatientById(id).subscribe({
      next: (patient) => {
        /*const emailControl = this.basicInfoForm.get('email');
        emailControl?.setAsyncValidators([
          PatientValidators.emailUniquenessValidator(this.patientApiService, id)
        ]);*/
        
        this.patientForm.patchValue({
          basicInfo: {
            firstName: patient.firstName,
            middleName: patient.middleName || '',
            lastName: patient.lastName,
            dateOfBirth: patient.dateOfBirth.split('T')[0],
            gender: patient.gender,
            maritalStatus: patient.maritalStatus || '',
            email: patient.email,
            mobilePhone: patient.mobilePhone,
            homePhone: patient.homePhone || ''
          },
          address: {
            street: patient.streetAddress,
            city: patient.city,
            state: patient.state,
            zipCode: patient.zipCode
          },
          insurance: {
            emergencyContactName: patient.emergencyContactName || '',
            emergencyContactPhone: patient.emergencyContactPhone || '',
            emergencyRelationship: patient.emergencyContactRelationship || ''
          }
        });
      },
      error: (error) => {
        console.error('Error loading patient:', error);
        this.router.navigate(['/app/patients']);
      }
    });
  }

  get basicInfoForm(): FormGroup {
    return this.patientForm.get('basicInfo') as FormGroup;
  }

  get addressForm(): FormGroup {
    return this.patientForm.get('address') as FormGroup;
  }

  get insuranceForm(): FormGroup {
    return this.patientForm.get('insurance') as FormGroup;
  }

  isCurrentStepValid(): boolean {
    switch (this.currentStep) {
      case 0:
        return this.basicInfoForm.valid;
      case 1:
        return this.addressForm.valid;
      case 2:
        return this.insuranceForm.valid;
      default:
        return false;
    }
  }

  nextStep() {
    if (this.currentStep < this.steps.length - 1) {
      this.currentStep++;
    }
  }

  previousStep() {
    if (this.currentStep > 0) {
      this.currentStep--;
    }
  }
  

  onSubmit() {

    if (this.patientForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      const formValue = this.patientForm.value;

      // Trim whitespace from string fields
      const trimmedFormValue = {
        basicInfo: {
          ...formValue.basicInfo,
          firstName: formValue.basicInfo.firstName?.trim(),
          middleName: formValue.basicInfo.middleName?.trim(),
          lastName: formValue.basicInfo.lastName?.trim(),
          email: formValue.basicInfo.email?.trim()
        },
        address: {
          ...formValue.address,
          street: formValue.address.street?.trim(),
          city: formValue.address.city?.trim(),
          state: formValue.address.state?.trim(),
          zipCode: formValue.address.zipCode?.trim()
        },
        insurance: formValue.insurance
      };

      if (this.isEditMode()) {
        const dto: UpdatePatientDto = {
          firstName: trimmedFormValue.basicInfo.firstName,
          lastName: trimmedFormValue.basicInfo.lastName,
          dateOfBirth: trimmedFormValue.basicInfo.dateOfBirth,
          gender: Number(trimmedFormValue.basicInfo.gender),
          race: trimmedFormValue.basicInfo.race,
          mobilePhone: trimmedFormValue.basicInfo.mobilePhone,
          email: trimmedFormValue.basicInfo.email,
          streetAddress: trimmedFormValue.address.street,
          city: trimmedFormValue.address.city,
          state: trimmedFormValue.address.state,
          zipCode: trimmedFormValue.address.zipCode,
          primaryNephrologistId: trimmedFormValue.basicInfo.primaryNephrologistId,
          middleName: trimmedFormValue.basicInfo.middleName || null,
          ssn: trimmedFormValue.basicInfo.ssn || null,
          maritalStatus: trimmedFormValue.basicInfo.maritalStatus ? Number(trimmedFormValue.basicInfo.maritalStatus) : null,
          homePhone: trimmedFormValue.basicInfo.homePhone || null,
          emergencyContactName: trimmedFormValue.insurance.emergencyContactName || null,
          emergencyContactPhone: trimmedFormValue.insurance.emergencyContactPhone || null,
          emergencyContactRelationship: trimmedFormValue.insurance.emergencyRelationship || null
        };

        this.patientApiService.updatePatient(this.patientId()!, dto).subscribe({
          next: () => {
            this.router.navigate(['/app/patients']);
          },
          error: (error) => {
            console.error('Error updating patient:', error);
            this.isSubmitting = false;
          },
          complete: () => {
            this.isSubmitting = false;
          }
        });
      } else {
        const dto: CreatePatientDto = {
          // Required fields
          firstName: trimmedFormValue.basicInfo.firstName,
          lastName: trimmedFormValue.basicInfo.lastName,
          dateOfBirth: trimmedFormValue.basicInfo.dateOfBirth,
          gender: Number(trimmedFormValue.basicInfo.gender),
          race: trimmedFormValue.basicInfo.race,
          primaryNephrologistId: trimmedFormValue.basicInfo.primaryNephrologistId,
          email: trimmedFormValue.basicInfo.email,
          mobilePhone: trimmedFormValue.basicInfo.mobilePhone,
          streetAddress: trimmedFormValue.address.street,
          city: trimmedFormValue.address.city,
          state: trimmedFormValue.address.state,
          zipCode: trimmedFormValue.address.zipCode,
          
          // Optional fields
          middleName: trimmedFormValue.basicInfo.middleName || undefined,
          maritalStatus: trimmedFormValue.basicInfo.maritalStatus ? Number(trimmedFormValue.basicInfo.maritalStatus) : undefined,
          ssn: trimmedFormValue.basicInfo.ssn || undefined,
          homePhone: trimmedFormValue.basicInfo.homePhone || undefined,
          emergencyContactName: trimmedFormValue.insurance.emergencyContactName || undefined,
          emergencyContactRelationship: trimmedFormValue.insurance.emergencyRelationship || undefined,
          emergencyContactPhone: trimmedFormValue.insurance.emergencyContactPhone || undefined
        };

        this.patientApiService.createPatient(dto).subscribe({
          next: () => {
            this.router.navigate(['/app/patients']);
          },
          error: (error) => {
            console.error('Error creating patient:', error);
            this.isSubmitting = false;
          },
          complete: () => {
            this.isSubmitting = false;
          }
        });
      }
    }
  }

  onCancel(): void {
    this.router.navigate(['/app/patients']);
  }
}
