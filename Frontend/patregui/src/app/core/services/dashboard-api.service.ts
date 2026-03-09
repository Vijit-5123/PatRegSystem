import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface DashboardStatistics {
  totalPatients: number;
  activePatients: number;
  recentPatients: number;
  genderDistribution: {
    male: number;
    female: number;
    other: number;
  };
  ageGroups: {
    age0To18: number;
    age19To35: number;
    age36To60: number;
    age60Plus: number;
  };
  ckdStageDistribution: {
    stage1: number;
    stage2: number;
    stage3: number;
    stage4: number;
    stage5: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class DashboardApiService {
  private readonly baseUrl = `${environment.apiBaseUrl}/dashboard`;

  constructor(private http: HttpClient) {}

  getStatistics(): Observable<DashboardStatistics> {
    return this.http.get<DashboardStatistics>(`${this.baseUrl}/statistics`);
  }
}
