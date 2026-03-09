export enum AssessmentStatus {
  Draft = 1,
  Submitted = 2,
  Reviewed = 3
}

export interface CreateClinicalAssessmentDto {
  patientId: number;
  templateId: number;
}

export interface ClinicalAssessmentResponseDto {
  id: number;
  patientId: number;
  templateId: number;
  templateName: string;
  status: AssessmentStatus;
  createdAt: string;
  createdBy: string;
  reviewedAt?: string;
  reviewedBy?: string;
  responses: AssessmentResponseDto[];
}

export interface AssessmentResponseDto {
  questionId: number;
  answerValue?: string;
}
