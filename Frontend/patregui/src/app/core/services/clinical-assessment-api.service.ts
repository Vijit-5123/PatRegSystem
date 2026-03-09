import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateClinicalAssessmentDto, ClinicalAssessmentResponseDto } from '../models/clinical-assessment.models';

@Injectable({
  providedIn: 'root'
})
export class ClinicalAssessmentApiService {
  private readonly baseUrl = `${environment.apiBaseUrl}/clinicalassessments`;

  constructor(private http: HttpClient) {}

  getByPatientId(patientId: number): Observable<ClinicalAssessmentResponseDto[]> {
    return this.http.get<ClinicalAssessmentResponseDto[]>(`${this.baseUrl}/patient/${patientId}`)
      .pipe(catchError(this.handleError));
  }

  getById(id: number): Observable<ClinicalAssessmentResponseDto> {
    return this.http.get<ClinicalAssessmentResponseDto>(`${this.baseUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  create(payload: CreateClinicalAssessmentDto): Observable<ClinicalAssessmentResponseDto> {
    return this.http.post<ClinicalAssessmentResponseDto>(this.baseUrl, payload)
      .pipe(catchError(this.handleError));
  }

  submit(id: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/submit/${id}`, {})
      .pipe(catchError(this.handleError));
  }

  review(id: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/review/${id}`, {})
      .pipe(catchError(this.handleError));
  }

  submitResponses(id: number, responses: any[]): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${id}/responses`, responses)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('API Error:', error);
    return throwError(() => error);
  }
}
