export enum CKDStage {
  Stage1 = 1,
  Stage2 = 2,
  Stage3 = 3,
  Stage4 = 4,
  Stage5 = 5
}

export enum DialysisType {
  None = 0,
  Hemodialysis = 1,
  PeritonealDialysis = 2
}

export interface CreateKidneyProfileDto {
  ckdStage: CKDStage;
  dialysisType: DialysisType;
  dialysisStartDate?: string;
  primaryDiagnosis: string;
  notes?: string;
}

export interface UpdateKidneyProfileDto {
  ckdStage: CKDStage;
  dialysisType: DialysisType;
  dialysisStartDate?: string;
  primaryDiagnosis: string;
  notes?: string;
}

export interface KidneyProfileResponseDto {
  id: number;
  patientId: number;
  ckdStage: CKDStage;
  dialysisType: DialysisType;
  dialysisStartDate?: string;
  primaryDiagnosis: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}
