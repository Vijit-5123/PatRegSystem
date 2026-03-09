import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AssessmentTemplateDto {
  id: number;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
  createdBy?: string;
}

export interface CreateTemplateDto {
  name: string;
  description?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AssessmentTemplateApiService {
  private readonly baseUrl = `${environment.apiBaseUrl}/assessmenttemplates`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<AssessmentTemplateDto[]> {
    return this.http.get<AssessmentTemplateDto[]>(this.baseUrl)
      .pipe(catchError(this.handleError));
  }

  getById(id: number): Observable<AssessmentTemplateDto> {
    return this.http.get<AssessmentTemplateDto>(`${this.baseUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  create(dto: CreateTemplateDto): Observable<AssessmentTemplateDto> {
    return this.http.post<AssessmentTemplateDto>(this.baseUrl, dto)
      .pipe(catchError(this.handleError));
  }

  deactivate(id: number): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/deactivate/${id}`, {})
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('API Error:', error);
    return throwError(() => error);
  }
}
