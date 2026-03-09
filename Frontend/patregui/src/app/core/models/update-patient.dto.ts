import { Gender } from './gender.enum';
import { MaritalStatus } from './marital-status.enum';

export interface UpdatePatientDto {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: Gender;
  race: string;
  mobilePhone: string;
  email: string;
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  primaryNephrologistId: string;
  middleName?: string | null;
  ssn?: string | null;
  maritalStatus?: MaritalStatus | null;
  homePhone?: string | null;
  emergencyContactName?: string | null;
  emergencyContactRelationship?: string | null;
  emergencyContactPhone?: string | null;
}
