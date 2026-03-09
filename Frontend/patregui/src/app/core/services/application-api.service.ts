import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateApplicationDto } from '../models/application.models';

@Injectable({
  providedIn: 'root'
})
export class ApplicationApiService {
  private readonly baseUrl = `${environment.apiBaseUrl}/applications`;

  constructor(private http: HttpClient) {}

  createApplication(dto: CreateApplicationDto): Observable<any> {
    return this.http.post<any>(this.baseUrl, dto);
  }

  getAll(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl);
  }

  approve(id: string): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}/approve`, {});
  }

  reject(id: string): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}/reject`, {});
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
