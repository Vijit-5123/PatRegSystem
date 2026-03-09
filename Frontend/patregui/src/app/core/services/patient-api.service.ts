import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError, EMPTY } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { CreatePatientDto } from '../models/create-patient.dto';
import { UpdatePatientDto } from '../models/update-patient.dto';
import { PatientResponseDto } from '../models/patient-response.dto';
import { PatientListDto } from '../models/patient-list.dto';

@Injectable({
  providedIn: 'root'
})
export class PatientApiService {
  private readonly baseUrl = `${environment.apiBaseUrl}/patients`;

  constructor(private http: HttpClient) {}

  createPatient(payload: CreatePatientDto): Observable<PatientResponseDto> {
    return this.http.post<PatientResponseDto>(this.baseUrl, payload)
      .pipe(
        catchError(this.handleError)
      );
  }

  getAllPatients(): Observable<PatientResponseDto[]> {
    return this.http.get<PatientResponseDto[]>(this.baseUrl)
      .pipe(
        catchError(this.handleError)
      );
  }

  getPatientList(): Observable<PatientListDto[]> {
    return this.http.get<PatientListDto[]>(`${this.baseUrl}/list`)
      .pipe(
        catchError(this.handleError)
      );
  }

  getPatientById(id: number): Observable<PatientResponseDto> {
    return this.http.get<PatientResponseDto>(`${this.baseUrl}/${id}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  updatePatient(id: number, payload: UpdatePatientDto): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}`, payload)
      .pipe(
        catchError(this.handleError)
      );
  }

  deletePatient(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  fetchCityStateByZip(zip: string): Observable<{ city: string; state: string } | null> {
    return this.http.get<any>(`${environment.apiBaseUrl}/zipcode/${zip}`)
      .pipe(
        map(response => {
          if (response?.places && response.places.length > 0) {
            return {
              city: response.places[0]['place name'],
              state: response.places[0]['state abbreviation']
            };
          }
          return null;
        }),
        catchError(() => EMPTY)
      );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('API Error:', error);
    return throwError(() => error);
  }
}
