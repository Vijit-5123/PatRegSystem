import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { UserApiService } from '../../../core/services/user-api.service';
import { ApplicationApiService } from '../../../core/services/application-api.service';
import { ApplicationDto } from '../../../core/models/application.models';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-create-user-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatIconModule
  ],
  template: `
    <h2 mat-dialog-title>Create User Account</h2>
    <mat-dialog-content>
      <form [formGroup]="form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Full Name</mat-label>
          <input matInput formControlName="fullName" readonly>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Email</mat-label>
          <input matInput formControlName="email" readonly>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Role</mat-label>
          <mat-select formControlName="role">
            <mat-option value="Doctor">Doctor</mat-option>
            <mat-option value="Nurse">Nurse</mat-option>
            <mat-option value="Receptionist">Receptionist</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Password</mat-label>
          <input matInput [type]="showPassword ? 'text' : 'password'" formControlName="password">
          <button mat-icon-button matSuffix (click)="togglePasswordVisibility()" type="button">
            <mat-icon>{{ showPassword ? 'visibility_off' : 'visibility' }}</mat-icon>
          </button>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Confirm Password</mat-label>
          <input matInput [type]="showPassword ? 'text' : 'password'" formControlName="confirmPassword">
          @if (form.get('confirmPassword')?.hasError('passwordMismatch')) {
            <mat-error>Passwords do not match</mat-error>
          }
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="primary" (click)="onSubmit()" [disabled]="isSubmitting">
        @if (isSubmitting) {
          <mat-spinner diameter="20"></mat-spinner>
        } @else {
          Create User
        }
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .full-width {
      width: 100%;
      margin-bottom: 1rem;
    }
    mat-dialog-actions {
      padding: 1rem 0 0 0;
    }
  `]
})
export class CreateUserDialogComponent implements OnInit {
  form!: FormGroup;
  isSubmitting = false;
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private userApiService: UserApiService,
    private applicationApiService: ApplicationApiService,
    private dialogRef: MatDialogRef<CreateUserDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { application: ApplicationDto }
  ) {}

  ngOnInit(): void {
    const password = this.generatePassword();
    this.form = this.fb.group({
      fullName: [this.data.application.fullName, Validators.required],
      email: [this.data.application.email, Validators.required],
      role: [this.data.application.roleRequested, Validators.required],
      password: [password, Validators.required],
      confirmPassword: [password, Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(control: AbstractControl): { [key: string]: boolean } | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    
    if (!password || !confirmPassword) return null;
    return password.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  generatePassword(): string {
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const special = '!@#$%^&*';
    
    let password = '';
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += special[Math.floor(Math.random() * special.length)];
    
    const all = uppercase + lowercase + numbers + special;
    for (let i = password.length; i < 10; i++) {
      password += all[Math.floor(Math.random() * all.length)];
    }
    
    return password.split('').sort(() => Math.random() - 0.5).join('');
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSubmit(): void {
    if (this.form.invalid || this.isSubmitting) return;

    this.isSubmitting = true;

    const userData = {
      fullName: this.form.value.fullName,
      email: this.form.value.email,
      password: this.form.value.password,
      confirmPassword: this.form.value.confirmPassword,
      role: this.form.value.role
    };

    this.userApiService.createUser(userData).subscribe({
      next: () => {
        const password = this.form.value.password;
        this.userApiService.sendCredentials({
          email: userData.email,
          password: password
        }).subscribe({
          next: () => {
            this.applicationApiService.delete(this.data.application.id).subscribe({
              next: () => {
                Swal.fire({
                  icon: 'success',
                  title: 'User Created',
                  text: 'User account created and credentials sent via email.',
                  confirmButtonColor: '#667eea'
                });
                this.dialogRef.close(true);
              },
              error: () => {
                Swal.fire({
                  icon: 'warning',
                  title: 'Partial Success',
                  text: 'User created but failed to remove application.',
                  confirmButtonColor: '#667eea'
                });
                this.dialogRef.close(true);
              }
            });
          },
          error: () => {
            Swal.fire({
              icon: 'warning',
              title: 'User Created',
              text: 'User created but failed to send credentials email.',
              confirmButtonColor: '#667eea'
            });
            this.dialogRef.close(true);
          }
        });
      },
      error: (error) => {
        this.isSubmitting = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.error?.message || 'Failed to create user',
          confirmButtonColor: '#667eea'
        });
      }
    });
  }
}
