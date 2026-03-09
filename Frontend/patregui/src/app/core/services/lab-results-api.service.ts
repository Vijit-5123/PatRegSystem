import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateLabResultDto, UpdateLabResultDto, LabResultResponseDto } from '../models/lab-results.models';

@Injectable({
  providedIn: 'root'
})
export class LabResultsApiService {
  private readonly baseUrl = `${environment.apiBaseUrl}/labresults`;

  constructor(private http: HttpClient) {}

  getByPatientId(patientId: number): Observable<LabResultResponseDto[]> {
    return this.http.get<LabResultResponseDto[]>(`${this.baseUrl}/patient/${patientId}`)
      .pipe(catchError(this.handleError));
  }

  create(payload: CreateLabResultDto): Observable<LabResultResponseDto> {
    return this.http.post<LabResultResponseDto>(this.baseUrl, payload)
      .pipe(catchError(this.handleError));
  }

  update(id: number, payload: UpdateLabResultDto): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}`, payload)
      .pipe(catchError(this.handleError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('API Error:', error);
    return throwError(() => error);
  }
}
