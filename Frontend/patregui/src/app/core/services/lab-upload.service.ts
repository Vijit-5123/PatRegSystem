import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface LabUploadResponse {
  labValues: {
    creatinine?: number;
    egfr?: number;
    bun?: number;
    potassium?: number;
    hemoglobin?: number;
    albumin?: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class LabUploadService {
  private readonly baseUrl = `${environment.apiBaseUrl}/lab/upload`;

  constructor(private http: HttpClient) {}

  uploadLabReport(file: File): Observable<LabUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<LabUploadResponse>(this.baseUrl, formData)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('Lab Upload API Error:', error);
    return throwError(() => error);
  }
}