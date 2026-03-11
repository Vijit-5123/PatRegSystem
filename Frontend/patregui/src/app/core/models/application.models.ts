export enum ApplicationStatus {
  Pending = 0,
  Approved = 1,
  Rejected = 2
}

export interface CreateApplicationDto {
  fullName: string;
  email: string;
  phone?: string;
  roleRequested: string;
  licenseNumber?: string;
  yearsOfExperience?: number;
  organization?: string;
  motivation?: string;
}

export interface ApplicationDto {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  roleRequested: string;
  licenseNumber: string;
  yearsOfExperience: number;
  organization: string;
  motivation?: string;
  status: ApplicationStatus;
  createdAt: string;
}
