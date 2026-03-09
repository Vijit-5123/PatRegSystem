import { Component, OnInit, OnDestroy, signal, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { UiStatusBadgeComponent } from '../../shared/components/ui-status-badge/ui-status-badge.component';
import { PatientViewModalComponent } from './components/patient-view-modal/patient-view-modal.component';
import { PatientApiService } from '../../core/services/patient-api.service';
import { InsuranceApiService } from '../../core/services/insurance-api.service';
import { AuthService } from '../../core/services/auth.service';
import { AppRoles } from '../../core/constants/app-roles';
import { PatientResponseDto } from '../../core/models/patient-response.dto';
import { PatientListDto } from '../../core/models/patient-list.dto';
import { CreateInsuranceDto } from '../../core/models/insurance.models';
import { Gender } from '../../core/models/gender.enum';
import { EnumUtils } from '../../core/utils/enum.utils';
import Swal from 'sweetalert2';
import { Subject, combineLatest } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil, startWith } from 'rxjs/operators';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule,
    UiStatusBadgeComponent,
    PatientViewModalComponent
  ],
  templateUrl: './patient-list.page.html',
  styleUrls: ['./patient-list.page.scss']
})
export class PatientListPage implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = ['id', 'firstName', 'lastName', 'dateOfBirth', 'gender', 'mobilePhone', 'status', 'actions'];
  dataSource = new MatTableDataSource<PatientListDto>([]);
  
  allPatients: PatientListDto[] = [];
  patients = signal<PatientListDto[]>([]);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string>('');
  successMessage = signal<string>('');
  selectedPatient = signal<PatientResponseDto | null>(null);
  isViewModalOpen = signal<boolean>(false);
  isInsuranceModalOpen = signal<boolean>(false);
  selectedPatientForInsurance = signal<number | null>(null);
  insuranceForm!: FormGroup;

  searchControl = new FormControl('');
  sortControl = new FormControl('default');
  private destroy$ = new Subject<void>();

  constructor(
    private router: Router,
    private patientApiService: PatientApiService,
    private insuranceApiService: InsuranceApiService,
    public authService: AuthService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    this.initInsuranceForm();
  }

  get AppRoles() {
    return AppRoles;
  }

  ngOnInit(): void {
    this.loadPatients();
    this.setupSearchAndSort();
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
  }

  initInsuranceForm(): void {
    this.insuranceForm = this.fb.group({
      providerName: ['', [Validators.required, Validators.maxLength(150)]],
      policyNumber: ['', Validators.maxLength(50)],
      groupNumber: ['', Validators.maxLength(50)],
      effectiveDate: [''],
      expiryDate: [''],
      isPrimary: [false]
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setupSearchAndSort(): void {
    combineLatest([
      this.searchControl.valueChanges.pipe(
        startWith(''),
        debounceTime(400),
        distinctUntilChanged()
      ),
      this.sortControl.valueChanges.pipe(
        startWith('default'),
        distinctUntilChanged()
      )
    ])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([searchTerm, sortOption]) => {
        this.applyFilterAndSort(searchTerm || '', sortOption || 'default');
      });
  }

  applyFilterAndSort(searchTerm: string, sortOption: string): void {
    let filtered: PatientListDto[];
    
    if (!searchTerm.trim()) {
      filtered = [...this.allPatients];
    } else {
      const term = searchTerm.toLowerCase().trim();
      filtered = this.allPatients.filter(patient =>
        patient.firstName?.toLowerCase().includes(term) ||
        patient.lastName?.toLowerCase().includes(term) ||
        patient.mobilePhone?.includes(term) ||
        patient.mrn?.toLowerCase().includes(term) ||
        patient.id?.toString().includes(term)
      );
    }

    const sorted = this.applySorting(filtered, sortOption);
    this.patients.set(sorted);
    this.dataSource.data = sorted;
  }

  private applySorting(patients: PatientListDto[], sortOption: string): PatientListDto[] {
    const patientsCopy = [...patients];

    switch (sortOption) {
      case 'idAsc':
        return patientsCopy.sort((a, b) => a.id - b.id);
      case 'idDesc':
        return patientsCopy.sort((a, b) => b.id - a.id);
      case 'nameAsc':
        return patientsCopy.sort((a, b) => {
          const nameA = `${a.firstName || ''} ${a.lastName || ''}`.toLowerCase().trim();
          const nameB = `${b.firstName || ''} ${b.lastName || ''}`.toLowerCase().trim();
          return nameA.localeCompare(nameB);
        });
      case 'nameDesc':
        return patientsCopy.sort((a, b) => {
          const nameA = `${a.firstName || ''} ${a.lastName || ''}`.toLowerCase().trim();
          const nameB = `${b.firstName || ''} ${b.lastName || ''}`.toLowerCase().trim();
          return nameB.localeCompare(nameA);
        });
      case 'default':
      default:
        return patientsCopy;
    }
  }

  loadPatients(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.patientApiService.getPatientList().subscribe({
      next: (data) => {
        const sortedData = data.sort((a, b) => b.id - a.id);
        this.allPatients = sortedData;
        this.patients.set(sortedData);
        this.dataSource.data = sortedData;
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Failed to load patients. Please try again.');
        this.isLoading.set(false);
        console.error(error);
      }
    });
  }

  trackById(index: number, patient: PatientListDto): number {
    return patient.id;
  }

  getGenderDisplay(gender: number): string {
    return EnumUtils.getGenderDisplay(gender);
  }

  getPatientStatus(patient: PatientListDto): string {
    return 'Active'; // PatientListDto doesn't have isDeleted field
  }

  onView(patientId: number): void {
    this.router.navigate(['/app/patients', patientId]);
  }

  onCloseViewModal(): void {
    this.isViewModalOpen.set(false);
    this.selectedPatient.set(null);
  }

  onUpdate(patientId: number): void {
    this.router.navigate(['/app/patients/update', patientId]);
  }

  onDelete(patientId: number): void {
    const patient = this.patients().find(p => p.id === patientId);
    if (!patient) return;

    Swal.fire({
      title: 'Delete Patient?',
      html: `Are you sure you want to delete <strong>${patient.firstName} ${patient.lastName}</strong>?<br><small>This action cannot be undone.</small>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete',
      cancelButtonText: 'Cancel',
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        this.patientApiService.deletePatient(patientId).subscribe({
          next: () => {
            this.snackBar.open(`${patient.firstName} ${patient.lastName} has been deleted successfully.`, 'Close', {
              duration: 3000
            });
            this.loadPatients();
          },
          error: (error) => {
            console.error('Error deleting patient:', error);
            this.snackBar.open('Failed to delete patient. Please try again.', 'Close', {
              duration: 3000
            });
          }
        });
      }
    });
  }

  onRegisterClick() {
    this.router.navigate(['/app/patients/register']);
  }

  openInsuranceModal(patientId: number): void {
    this.selectedPatientForInsurance.set(patientId);
    this.insuranceForm.reset({ isPrimary: false });
    this.isInsuranceModalOpen.set(true);
  }

  closeInsuranceModal(): void {
    this.isInsuranceModalOpen.set(false);
    this.insuranceForm.reset();
    this.selectedPatientForInsurance.set(null);
  }

  saveInsurance(): void {
    if (this.insuranceForm.invalid || !this.selectedPatientForInsurance()) return;

    const formValue = this.insuranceForm.value;
    const effectiveDate = formValue.effectiveDate || undefined;
    const expiryDate = formValue.expiryDate || undefined;

    if (effectiveDate && expiryDate && new Date(effectiveDate) >= new Date(expiryDate)) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid Dates',
        text: 'Effective date must be before expiry date'
      });
      return;
    }

    const dto: CreateInsuranceDto = {
      patientId: this.selectedPatientForInsurance()!,
      providerName: formValue.providerName,
      policyNumber: formValue.policyNumber || undefined,
      groupNumber: formValue.groupNumber || undefined,
      effectiveDate,
      expiryDate,
      isPrimary: formValue.isPrimary
    };

    this.insuranceApiService.create(dto).subscribe({
      next: () => {
        this.snackBar.open('Insurance added successfully', 'Close', {
          duration: 2000
        });
        this.closeInsuranceModal();
      },
      error: (error: any) => {
        this.snackBar.open(error.error?.message || 'Failed to add insurance', 'Close', {
          duration: 3000
        });
      }
    });
  }

  canAddInsurance(): boolean {
    return this.authService.hasAnyRole([AppRoles.Admin, AppRoles.Receptionist]);
  }
}