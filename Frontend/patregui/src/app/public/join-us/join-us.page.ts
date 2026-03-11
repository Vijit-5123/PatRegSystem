import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ApplicationApiService } from '../../core/services/application-api.service';
import { CreateApplicationDto } from '../../core/models/application.models';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-join-us',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './join-us.page.html',
  styleUrls: ['./join-us.page.scss']
})
export class JoinUsPage implements OnInit {
  applicationForm!: FormGroup;
  submitted = false;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private applicationApiService: ApplicationApiService
  ) {}

  ngOnInit(): void {
    this.applicationForm = this.fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      roleRequested: ['', Validators.required],
      licenseNumber: ['', Validators.required],
      yearsOfExperience: ['', [Validators.required, Validators.min(0)]],
      organization: ['', Validators.required],
      motivation: ['']
    });
  }

  get f() {
    return this.applicationForm.controls;
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.applicationForm.invalid || this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;

    const payload: CreateApplicationDto = {
      fullName: this.applicationForm.value.fullName,
      email: this.applicationForm.value.email,
      phone: this.applicationForm.value.phone,
      roleRequested: this.applicationForm.value.roleRequested,
      licenseNumber: this.applicationForm.value.licenseNumber,
      yearsOfExperience: this.applicationForm.value.yearsOfExperience,
      organization: this.applicationForm.value.organization,
      motivation: this.applicationForm.value.motivation
    };

    this.applicationApiService.createApplication(payload).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Application Submitted',
          text: 'Application submitted successfully. Our team will review your request.',
          confirmButtonColor: '#667eea'
        });
        this.applicationForm.reset();
        this.submitted = false;
        this.isSubmitting = false;
      },
      error: (error) => {
        console.error('Error submitting application:', error);
        Swal.fire({
          icon: 'error',
          title: 'Submission Failed',
          text: 'Failed to submit application. Please try again later.',
          confirmButtonColor: '#667eea'
        });
        this.isSubmitting = false;
      }
    });
  }
}
