import { Gender } from './gender.enum';
import { MaritalStatus } from './marital-status.enum';

export interface CreatePatientDto {
  firstName: string;
  middleName?: string;
  lastName: string;
  dateOfBirth: string;
  gender: Gender;
  race: string;
  mobilePhone: string;
  maritalStatus?: MaritalStatus;
  email: string;
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  primaryNephrologistId: string;

  ssn?: string;
  homePhone?: string;
  emergencyContactName?: string;
  emergencyContactRelationship?: string;
  emergencyContactPhone?: string;
}
