export interface InsuranceDto {
  id: number;
  patientId: number;
  providerName: string;
  policyNumber?: string;
  groupNumber?: string;
  effectiveDate?: string;
  expiryDate?: string;
  isPrimary: boolean;
}

export interface CreateInsuranceDto {
  patientId: number;
  providerName: string;
  policyNumber?: string;
  groupNumber?: string;
  effectiveDate?: string;
  expiryDate?: string;
  isPrimary?: boolean;
}

export interface UpdateInsuranceDto {
  providerName: string;
  policyNumber?: string;
  groupNumber?: string;
  effectiveDate?: string;
  expiryDate?: string;
  isPrimary?: boolean;
}
