import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/services/auth.service';
import { AppRoles } from '../../core/constants/app-roles';
import { KidneyFactsCarouselComponent } from '../../shared/components/kidney-facts-carousel/kidney-facts-carousel.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    KidneyFactsCarouselComponent
  ],
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss']
})
export class LoginPage {
  loginForm: FormGroup;
  isSubmitting = signal<boolean>(false);

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid && !this.isSubmitting()) {
      this.isSubmitting.set(true);

      this.authService.login(this.loginForm.value).subscribe({
        next: () => {
          const user = this.authService.currentUser();
          if (user?.roles.includes(AppRoles.Receptionist)) {
            this.router.navigate(['/app/patients']);
          } else {
            this.router.navigate(['/app/dashboard']);
          }
        },
        error: (error) => {
          this.isSubmitting.set(false);
          
          const errorMessage = error.error?.message || 
                               error.error?.title || 
                               'Invalid email or password. Please try again.';

          Swal.fire({
            title: 'Login Failed',
            text: errorMessage,
            icon: 'error',
            confirmButtonColor: '#3f51b5'
          });
        },
        complete: () => {
          this.isSubmitting.set(false);
        }
      });
    }
  }

  get email() {
    return this.loginForm.get('email');
  }

  get password() {
    return this.loginForm.get('password');
  }
}