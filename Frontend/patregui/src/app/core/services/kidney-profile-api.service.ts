import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateKidneyProfileDto, UpdateKidneyProfileDto, KidneyProfileResponseDto } from '../models/kidney-profile.models';

@Injectable({
  providedIn: 'root'
})
export class KidneyProfileApiService {
  private readonly baseUrl = `${environment.apiBaseUrl}/kidneyprofiles`;

  constructor(private http: HttpClient) {}

  getByPatientId(patientId: number): Observable<KidneyProfileResponseDto> {
    return this.http.get<KidneyProfileResponseDto>(`${this.baseUrl}/patient/${patientId}`)
      .pipe(catchError(this.handleError));
  }

  create(patientId: number, payload: CreateKidneyProfileDto): Observable<KidneyProfileResponseDto> {
    const createPayload = { ...payload, patientId };
    return this.http.post<KidneyProfileResponseDto>(`${this.baseUrl}`, createPayload)
      .pipe(catchError(this.handleError));
  }

  update(id: number, payload: UpdateKidneyProfileDto): Observable<void> {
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
