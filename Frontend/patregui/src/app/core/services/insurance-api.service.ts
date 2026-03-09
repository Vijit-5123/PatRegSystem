import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { InsuranceDto, CreateInsuranceDto, UpdateInsuranceDto } from '../models/insurance.models';

@Injectable({
  providedIn: 'root'
})
export class InsuranceApiService {
  private apiUrl = `${environment.apiBaseUrl}/insurances`;

  constructor(private http: HttpClient) {}

  getByPatientId(patientId: number): Observable<InsuranceDto[]> {
    return this.http.get<InsuranceDto[]>(`${this.apiUrl}/patient/${patientId}`);
  }

  create(dto: CreateInsuranceDto): Observable<InsuranceDto> {
    return this.http.post<InsuranceDto>(this.apiUrl, dto);
  }

  update(id: number, dto: UpdateInsuranceDto): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  setPrimary(id: number): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${id}/set-primary`, {});
  }
}
