import { Component, Input, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { InsuranceApiService } from '../../../../../core/services/insurance-api.service';
import { AuthService } from '../../../../../core/services/auth.service';
import { AppRoles } from '../../../../../core/constants/app-roles';
import { InsuranceDto, CreateInsuranceDto, UpdateInsuranceDto } from '../../../../../core/models/insurance.models';

@Component({
  selector: 'app-insurance-tab',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatChipsModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './insurance-tab.component.html',
  styleUrls: ['./insurance-tab.component.scss']
})
export class InsuranceTabComponent implements OnInit {
  @Input() patientId!: number;

  displayedColumns: string[] = ['providerName', 'policyNumber', 'groupNumber', 'effectiveDate', 'expiryDate', 'isPrimary', 'actions'];
  dataSource = new MatTableDataSource<InsuranceDto>([]);

  insurances = signal<InsuranceDto[]>([]);
  loading = signal<boolean>(false);
  isModalOpen = signal<boolean>(false);
  editingInsurance = signal<InsuranceDto | null>(null);
  insuranceForm!: FormGroup;

  AppRoles = AppRoles;

  constructor(
    private insuranceApiService: InsuranceApiService,
    public authService: AuthService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    console.log('Insurance Tab - Current User:', this.authService.currentUser());
    console.log('Insurance Tab - Can Edit:', this.canEdit());
    console.log('Insurance Tab - Can Delete:', this.canDelete());
    this.loadInsurances();
  }

  initForm(): void {
    this.insuranceForm = this.fb.group({
      providerName: ['', [Validators.required, Validators.maxLength(150)]],
      policyNumber: ['', Validators.maxLength(50)],
      groupNumber: ['', Validators.maxLength(50)],
      effectiveDate: [''],
      expiryDate: [''],
      isPrimary: [false]
    });
  }

  loadInsurances(): void {
    console.log('Loading Insurance API');
    this.loading.set(true);
    this.insuranceApiService.getByPatientId(this.patientId).subscribe({
      next: (data) => {
        const sorted = data.sort((a, b) => {
          if (a.isPrimary !== b.isPrimary) return a.isPrimary ? -1 : 1;
          if (a.effectiveDate && b.effectiveDate) {
            return new Date(b.effectiveDate).getTime() - new Date(a.effectiveDate).getTime();
          }
          return 0;
        });
        this.insurances.set(sorted);
        this.dataSource.data = sorted;
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Failed to load insurances:', error);
        this.loading.set(false);
      }
    });
  }

  openModal(insurance?: InsuranceDto): void {
    this.editingInsurance.set(insurance || null);
    if (insurance) {
      this.insuranceForm.patchValue({
        providerName: insurance.providerName,
        policyNumber: insurance.policyNumber || '',
        groupNumber: insurance.groupNumber || '',
        effectiveDate: insurance.effectiveDate ? insurance.effectiveDate.split('T')[0] : '',
        expiryDate: insurance.expiryDate ? insurance.expiryDate.split('T')[0] : '',
        isPrimary: insurance.isPrimary
      });
    } else {
      this.insuranceForm.reset({ isPrimary: false });
    }
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
    this.insuranceForm.reset();
    this.editingInsurance.set(null);
  }

  saveInsurance(): void {
    if (this.insuranceForm.invalid) return;

    const formValue = this.insuranceForm.value;
    const effectiveDate = formValue.effectiveDate || undefined;
    const expiryDate = formValue.expiryDate || undefined;

    if (effectiveDate && expiryDate && new Date(effectiveDate) >= new Date(expiryDate)) {
      this.snackBar.open('Effective date must be before expiry date', 'Close', {
        duration: 3000
      });
      return;
    }

    if (this.editingInsurance()) {
      const dto: UpdateInsuranceDto = {
        providerName: formValue.providerName,
        policyNumber: formValue.policyNumber || undefined,
        groupNumber: formValue.groupNumber || undefined,
        effectiveDate,
        expiryDate,
        isPrimary: formValue.isPrimary
      };

      this.insuranceApiService.update(this.editingInsurance()!.id, dto).subscribe({
        next: () => {
          this.snackBar.open('Insurance updated successfully', 'Close', {
            duration: 2000
          });
          this.closeModal();
          this.loadInsurances();
        },
        error: (error: any) => {
          this.snackBar.open(error.error?.message || 'Failed to update insurance', 'Close', {
            duration: 3000
          });
        }
      });
    } else {
      const dto: CreateInsuranceDto = {
        patientId: this.patientId,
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
          this.closeModal();
          this.loadInsurances();
        },
        error: (error: any) => {
          this.snackBar.open(error.error?.message || 'Failed to add insurance', 'Close', {
            duration: 3000
          });
        }
      });
    }
  }

  deleteInsurance(id: number): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Insurance?',
        message: 'This action cannot be undone.',
        confirmText: 'Delete',
        cancelText: 'Cancel'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.insuranceApiService.delete(id).subscribe({
          next: () => {
            this.snackBar.open('Insurance deleted successfully', 'Close', {
              duration: 2000
            });
            this.loadInsurances();
          },
          error: (error: any) => {
            this.snackBar.open('Failed to delete insurance', 'Close', {
              duration: 3000
            });
          }
        });
      }
    });
  }

  setPrimary(id: number): void {
    this.insuranceApiService.setPrimary(id).subscribe({
      next: () => {
        this.snackBar.open('Primary insurance set successfully', 'Close', {
          duration: 2000
        });
        this.loadInsurances();
      },
      error: (error: any) => {
        this.snackBar.open('Failed to set primary insurance', 'Close', {
          duration: 3000
        });
      }
    });
  }

  canEdit(): boolean {
    return this.authService.hasAnyRole([AppRoles.Admin, AppRoles.Receptionist]);
  }

  canDelete(): boolean {
    return this.authService.hasRole(AppRoles.Admin);
  }

  isExpired(expiryDate?: string): boolean {
    if (!expiryDate) return false;
    return new Date(expiryDate) < new Date();
  }

  formatDate(dateString?: string): string {
    return dateString ? new Date(dateString).toLocaleDateString() : 'N/A';
  }
}