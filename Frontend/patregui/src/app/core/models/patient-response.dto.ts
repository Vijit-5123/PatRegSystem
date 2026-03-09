import { Gender } from './gender.enum';
import { MaritalStatus } from './marital-status.enum';

export interface PatientResponseDto {
  id: number;
  mrn: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  dateOfBirth: string;
  gender: Gender;
  mobilePhone: string;
  homePhone?: string;
  email: string;
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  maritalStatus?: MaritalStatus;
  insuranceProvider?: string;
  policyNumber?: string;
  groupNumber?: string;
  emergencyContactName?: string;
  emergencyContactRelationship?: string;
  emergencyContactPhone?: string;
  createdAt: string;
  updatedAt?: string;
  isDeleted: boolean;
}
