import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AssessmentTemplateApiService, AssessmentTemplateDto, CreateTemplateDto } from '../../../../core/services/assessment-template-api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-template-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './template-list.page.html',
  styleUrls: ['./template-list.page.scss']
})
export class TemplateListPage implements OnInit {
  templates = signal<AssessmentTemplateDto[]>([]);
  isLoading = signal<boolean>(false);
  showModal = signal<boolean>(false);
  isCreating = signal<boolean>(false);
  templateForm!: FormGroup;

  constructor(
    private templateService: AssessmentTemplateApiService,
    private fb: FormBuilder,
    private router: Router
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    this.loadTemplates();
  }

  initForm(): void {
    this.templateForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(150)]],
      description: ['', Validators.maxLength(250)]
    });
  }

  loadTemplates(): void {
    this.isLoading.set(true);
    this.templateService.getAll().subscribe({
      next: (data) => {
        this.templates.set(data);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.isLoading.set(false);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to load templates'
        });
        console.error(error);
      }
    });
  }

  openModal(): void {
    this.templateForm.reset();
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
    this.templateForm.reset();
  }

  createTemplate(): void {
    if (this.templateForm.invalid || this.isCreating()) return;

    this.isCreating.set(true);
    const dto: CreateTemplateDto = this.templateForm.value;

    this.templateService.create(dto).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Template Created',
          timer: 2000,
          showConfirmButton: false
        });
        this.closeModal();
        this.loadTemplates();
        this.isCreating.set(false);
      },
      error: (error) => {
        this.isCreating.set(false);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to create template'
        });
        console.error(error);
      }
    });
  }

  viewTemplate(id: number): void {
    this.router.navigate(['/app/admin/templates', id]);
  }

  deactivateTemplate(template: AssessmentTemplateDto): void {
    Swal.fire({
      title: 'Deactivate Template?',
      text: `This will deactivate "${template.name}". It will no longer be available for new assessments.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, deactivate',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        this.templateService.deactivate(template.id).subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: 'Deactivated',
              timer: 2000,
              showConfirmButton: false
            });
            this.loadTemplates();
          },
          error: (error) => {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Failed to deactivate template'
            });
            console.error(error);
          }
        });
      }
    });
  }
}
