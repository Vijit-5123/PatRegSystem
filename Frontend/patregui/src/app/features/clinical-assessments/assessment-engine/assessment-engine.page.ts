import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ClinicalAssessmentApiService } from '../../../core/services/clinical-assessment-api.service';
import { AssessmentQuestionApiService } from '../../../core/services/assessment-question-api.service';
import { AuthService } from '../../../core/services/auth.service';
import { AppRoles } from '../../../core/constants/app-roles';
import { ClinicalAssessmentResponseDto, AssessmentStatus } from '../../../core/models/clinical-assessment.models';
import { QuestionResponseDto, QuestionType, ResponseDto } from '../../../core/models/assessment-question.models';
import { EnumUtils } from '../../../core/utils/enum.utils';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-assessment-engine',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './assessment-engine.page.html',
  styleUrls: ['./assessment-engine.page.scss']
})
export class AssessmentEnginePage implements OnInit {
  assessment = signal<ClinicalAssessmentResponseDto | null>(null);
  questions = signal<QuestionResponseDto[]>([]);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string>('');
  
  form = new FormGroup({});
  QuestionType = QuestionType;
  AppRoles = AppRoles;
  AssessmentStatus = AssessmentStatus;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private assessmentApiService: ClinicalAssessmentApiService,
    private questionApiService: AssessmentQuestionApiService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadAssessment(+id);
    } else {
      this.errorMessage.set('Invalid assessment ID');
    }
  }

  loadAssessment(id: number): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.assessmentApiService.getById(id).subscribe({
      next: (assessment) => {
        this.assessment.set(assessment);
        this.loadQuestions(assessment.templateId);
      },
      error: (error) => {
        this.errorMessage.set('Failed to load assessment');
        this.isLoading.set(false);
        console.error(error);
      }
    });
  }

  loadQuestions(templateId: number): void {
    this.questionApiService.getByTemplateId(templateId).subscribe({
      next: (questions) => {
        const sorted = questions.sort((a, b) => a.displayOrder - b.displayOrder);
        this.questions.set(sorted);
        this.buildForm(sorted);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Failed to load questions');
        this.isLoading.set(false);
        console.error(error);
      }
    });
  }

  buildForm(questions: QuestionResponseDto[]): void {
    const assessment = this.assessment();
    questions.forEach(q => {
      const validators = q.isRequired ? [Validators.required] : [];
      const existingResponse = assessment?.responses?.find(r => r.questionId === q.id);
      const control = new FormControl(existingResponse?.answerValue ?? '', validators);
      this.form.addControl(q.id.toString(), control);
    });

    // Enable/disable form based on status
    if (this.isEditable()) {
      this.form.enable();
    } else {
      this.form.disable();
    }
  }

  isEditable(): boolean {
    const assessment = this.assessment();
    if (!assessment) return false;

    // Draft assessments should be editable
    if (assessment.status !== AssessmentStatus.Draft) {
      return false;
    }

    // Only doctors can edit
    return this.authService.hasRole(AppRoles.Doctor);
  }

  parseOptions(optionsJson: string | undefined): string[] {
    if (!optionsJson) return [];
    try {
      return JSON.parse(optionsJson);
    } catch {
      return [];
    }
  }

  saveResponses(): void {
    if (this.form.invalid) {
      Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text: 'Please fill all required fields'
      });
      return;
    }

    const responses: ResponseDto[] = [];
    Object.keys(this.form.controls).forEach(key => {
      const value = this.form.get(key)?.value;
      if (value !== null && value !== '') {
        responses.push({
          questionId: +key,
          answerValue: value.toString()
        });
      }
    });

    this.assessmentApiService.submitResponses(this.assessment()!.id, responses).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Responses Saved',
          timer: 2000,
          showConfirmButton: false
        });
        this.loadAssessment(this.assessment()!.id);
      },
      error: (error: any) => {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to save responses'
        });
        console.error(error);
      }
    });
  }

  getStatusDisplay(status: number): string {
    return EnumUtils.getAssessmentStatusDisplay(status);
  }

  getStatusClass(status: number): string {
    return EnumUtils.getAssessmentStatusClass(status);
  }

  goBack(): void {
    this.router.navigate(['/app/patients', this.assessment()?.patientId]);
  }
}
