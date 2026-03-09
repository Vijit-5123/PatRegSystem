import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateUserDto, UserResponseDto, UpdateUserRoleDto } from '../models/user.models';

export interface DoctorDto {
  id: string;
  fullName: string;
  email: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserApiService {
  private readonly baseUrl = `${environment.apiBaseUrl}/users`;
  private readonly authUrl = `${environment.apiBaseUrl}/auth`;

  constructor(private http: HttpClient) {}

  getDoctors(): Observable<DoctorDto[]> {
    return this.http.get<DoctorDto[]>(`${this.baseUrl}/doctors`)
      .pipe(catchError(this.handleError));
  }

  getUsers(): Observable<UserResponseDto[]> {
    return this.http.get<UserResponseDto[]>(this.baseUrl)
      .pipe(catchError(this.handleError));
  }

  createUser(dto: CreateUserDto): Observable<UserResponseDto> {
    return this.http.post<UserResponseDto>(`${this.authUrl}/register`, dto)
      .pipe(catchError(this.handleError));
  }

  updateUserRole(userId: string, dto: UpdateUserRoleDto): Observable<UserResponseDto> {
    return this.http.patch<UserResponseDto>(`${this.baseUrl}/${userId}/role`, dto)
      .pipe(catchError(this.handleError));
  }

  activateUser(userId: string): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/${userId}/activate`, {})
      .pipe(catchError(this.handleError));
  }

  deactivateUser(userId: string): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/${userId}/deactivate`, {})
      .pipe(catchError(this.handleError));
  }

  sendCredentials(dto: { email: string; password: string }): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/send-credentials`, dto)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('API Error:', error);
    return throwError(() => error);
  }
}
