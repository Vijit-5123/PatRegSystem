export interface CreateUserDto {
  fullName: string;
  email: string;
  password: string;
  role: string;
}

export interface UserResponseDto {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isActive: boolean;
}

export interface UpdateUserRoleDto {
  role: string;
}
