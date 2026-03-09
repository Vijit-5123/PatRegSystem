import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AssessmentTemplateApiService, AssessmentTemplateDto } from '../../../../core/services/assessment-template-api.service';
import { AssessmentQuestionApiService } from '../../../../core/services/assessment-question-api.service';
import { QuestionResponseDto, QuestionType, CreateQuestionDto } from '../../../../core/models/assessment-question.models';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-template-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './template-detail.page.html',
  styleUrls: ['./template-detail.page.scss']
})
export class TemplateDetailPage implements OnInit {
  template = signal<AssessmentTemplateDto | null>(null);
  questions = signal<QuestionResponseDto[]>([]);
  isLoading = signal<boolean>(false);
  showQuestionModal = signal<boolean>(false);
  isCreatingQuestion = signal<boolean>(false);
  questionForm!: FormGroup;
  QuestionType = QuestionType;

  questionTypes = [
    { value: QuestionType.Text, label: 'Text' },
    { value: QuestionType.Number, label: 'Number' },
    { value: QuestionType.Date, label: 'Date' },
    { value: QuestionType.Dropdown, label: 'Dropdown' },
    { value: QuestionType.Radio, label: 'Radio' },
    { value: QuestionType.Checkbox, label: 'Checkbox' }
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private templateService: AssessmentTemplateApiService,
    private questionService: AssessmentQuestionApiService,
    private fb: FormBuilder
  ) {
    this.initQuestionForm();
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadTemplate(+id);
      this.loadQuestions(+id);
    }
  }

  initQuestionForm(): void {
    this.questionForm = this.fb.group({
      questionText: ['', [Validators.required, Validators.maxLength(500)]],
      questionType: ['', Validators.required],
      isRequired: [false],
      displayOrder: [1, [Validators.required, Validators.min(1)]],
      optionsJson: ['']
    });

    this.questionForm.get('questionType')?.valueChanges.subscribe(type => {
      this.updateOptionsValidation(type);
    });
  }

  updateOptionsValidation(type: any): void {
    const numType = +type;
    const optionsControl = this.questionForm.get('optionsJson');
    if (numType === QuestionType.Dropdown || numType === QuestionType.Radio || numType === QuestionType.Checkbox) {
      optionsControl?.setValidators([Validators.required]);
    } else {
      optionsControl?.clearValidators();
      optionsControl?.setValue('');
    }
    optionsControl?.updateValueAndValidity();
  }

  loadTemplate(id: number): void {
    this.isLoading.set(true);
    this.templateService.getById(id).subscribe({
      next: (data) => {
        this.template.set(data);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.isLoading.set(false);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to load template'
        });
        console.error(error);
      }
    });
  }

  loadQuestions(templateId: number): void {
    this.questionService.getByTemplateId(templateId).subscribe({
      next: (data) => {
        this.questions.set(data.sort((a, b) => a.displayOrder - b.displayOrder));
      },
      error: (error) => {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to load questions'
        });
        console.error(error);
      }
    });
  }

  openQuestionModal(): void {
    const maxOrder = this.questions().length > 0 
      ? Math.max(...this.questions().map(q => q.displayOrder)) 
      : 0;
    
    this.questionForm.reset({
      questionText: '',
      questionType: '',
      isRequired: false,
      displayOrder: maxOrder + 1,
      optionsJson: ''
    });
    this.showQuestionModal.set(true);
  }

  closeQuestionModal(): void {
    this.showQuestionModal.set(false);
    this.questionForm.reset();
  }

  needsOptions(type: any): boolean {
    const numType = +type;
    return numType === QuestionType.Dropdown || numType === QuestionType.Radio || numType === QuestionType.Checkbox;
  }

  validateJson(json: string): boolean {
    try {
      const parsed = JSON.parse(json);
      return Array.isArray(parsed) && parsed.length > 0;
    } catch {
      return false;
    }
  }

  createQuestion(): void {
    if (this.questionForm.invalid || this.isCreatingQuestion()) return;

    const formValue = this.questionForm.value;
    const questionType = +formValue.questionType;
    
    // Validate JSON if options are required
    if (this.needsOptions(questionType)) {
      if (!this.validateJson(formValue.optionsJson)) {
        Swal.fire({
          icon: 'error',
          title: 'Invalid Options',
          text: 'Options must be a valid JSON array, e.g., ["Option 1", "Option 2"]'
        });
        return;
      }
    }

    this.isCreatingQuestion.set(true);

    const dto: CreateQuestionDto = {
      templateId: this.template()!.id,
      questionText: formValue.questionText,
      questionType: questionType,
      isRequired: formValue.isRequired,
      displayOrder: formValue.displayOrder,
      optionsJson: this.needsOptions(questionType) ? formValue.optionsJson : undefined
    };

    this.questionService.create(dto).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Question Added',
          timer: 2000,
          showConfirmButton: false
        });
        this.closeQuestionModal();
        this.loadQuestions(this.template()!.id);
        this.isCreatingQuestion.set(false);
      },
      error: (error) => {
        this.isCreatingQuestion.set(false);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to add question'
        });
        console.error(error);
      }
    });
  }

  deactivateTemplate(): void {
    const template = this.template();
    if (!template) return;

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
            this.router.navigate(['/app/admin/templates']);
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

  getQuestionTypeLabel(type: number): string {
    const found = this.questionTypes.find(t => t.value === type);
    return found ? found.label : 'Unknown';
  }

  parseOptions(optionsJson?: string): string[] {
    if (!optionsJson) return [];
    try {
      return JSON.parse(optionsJson);
    } catch {
      return [];
    }
  }

  goBack(): void {
    this.router.navigate(['/app/admin/templates']);
  }
}
