import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { UserApiService } from '../../../../core/services/user-api.service';
import { AppRoles } from '../../../../core/constants/app-roles';

@Component({
  selector: 'app-create-user',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './create-user.page.html',
  styleUrls: ['./create-user.page.scss']
})
export class CreateUserPage {
  userForm: FormGroup;
  isSubmitting = signal<boolean>(false);
  
  roles = [
    { value: AppRoles.Admin, label: 'Admin' },
    { value: AppRoles.Doctor, label: 'Doctor' },
    { value: AppRoles.Nurse, label: 'Nurse' },
    { value: AppRoles.Receptionist, label: 'Receptionist' }
  ];

  constructor(
    private fb: FormBuilder,
    private userApiService: UserApiService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {
    this.userForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      role: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(control: AbstractControl): { [key: string]: boolean } | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    
    if (!password || !confirmPassword) {
      return null;
    }
    
    return password.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  onSubmit(): void {
    if (this.userForm.valid && !this.isSubmitting()) {
      this.isSubmitting.set(true);

      const { confirmPassword, ...userData } = this.userForm.value;

      this.userApiService.createUser(userData).subscribe({
        next: (response) => {
          this.snackBar.open('User created successfully!', 'Close', {
            duration: 3000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['success-snackbar']
          });
          this.isSubmitting.set(false);
          this.router.navigate(['/app/admin/users']);
        },
        error: (error) => {
          this.isSubmitting.set(false);
          
          let errorMessage = 'Failed to create user. Please try again.';
          
          if (error.error?.errors && Array.isArray(error.error.errors)) {
            errorMessage = error.error.errors.join('\n');
          } else if (error.error?.message) {
            errorMessage = error.error.message;
          } else if (error.error?.title) {
            errorMessage = error.error.title;
          }
          
          this.snackBar.open(errorMessage, 'Close', {
            duration: 8000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar']
          });
        }
      });
    }
  }

  navigateBack(): void {
    this.router.navigate(['/app/admin/users']);
  }

  get fullName() {
    return this.userForm.get('fullName');
  }

  get email() {
    return this.userForm.get('email');
  }

  get password() {
    return this.userForm.get('password');
  }

  get confirmPassword() {
    return this.userForm.get('confirmPassword');
  }

  get role() {
    return this.userForm.get('role');
  }
}
