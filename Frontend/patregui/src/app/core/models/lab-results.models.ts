export interface CreateLabResultDto {
  patientId: number;
  testDate: string;
  creatinine?: number;
  gfr?: number;
  bun?: number;
  potassium?: number;
  hemoglobin?: number;
  albumin?: number;
}

export interface UpdateLabResultDto {
  testDate: string;
  creatinine?: number;
  gfr?: number;
  bun?: number;
  potassium?: number;
  hemoglobin?: number;
  albumin?: number;
}

export interface LabResultResponseDto {
  id: number;
  patientId: number;
  testDate: string;
  creatinine?: number;
  gfr?: number;
  bun?: number;
  potassium?: number;
  hemoglobin?: number;
  albumin?: number;
}
