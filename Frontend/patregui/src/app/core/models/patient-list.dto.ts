import { Gender } from './gender.enum';

export interface PatientListDto {
  id: number;
  mrn: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: Gender;
  mobilePhone: string;
  city: string;
  state: string;
}
