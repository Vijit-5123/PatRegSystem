import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { NgApexchartsModule } from 'ng-apexcharts';
import { DashboardApiService, DashboardStatistics } from '../../core/services/dashboard-api.service';
import { ApexChart, ApexNonAxisChartSeries, ApexResponsive, ApexLegend } from 'ng-apexcharts';

export type ChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  labels: string[];
  colors: string[];
  responsive: ApexResponsive[];
  legend: ApexLegend;
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatProgressSpinnerModule, NgApexchartsModule],
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss']
})
export class DashboardPage implements OnInit {
  statistics = signal<DashboardStatistics | null>(null);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string>('');
  ckdChartOptions = signal<Partial<ChartOptions> | null>(null);

  constructor(
    private dashboardApiService: DashboardApiService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.dashboardApiService.getStatistics().subscribe({
      next: (data) => {
        this.statistics.set(data);
        this.initCKDChart(data);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Failed to load dashboard data');
        this.isLoading.set(false);
        console.error('Error loading dashboard data:', error);
      }
    });
  }

  getMalePercentage(): number {
    const stats = this.statistics();
    if (!stats || stats.totalPatients === 0) return 0;
    return Math.round((stats.genderDistribution.male / stats.totalPatients) * 100);
  }

  getFemalePercentage(): number {
    const stats = this.statistics();
    if (!stats || stats.totalPatients === 0) return 0;
    return Math.round((stats.genderDistribution.female / stats.totalPatients) * 100);
  }

  getOtherPercentage(): number {
    const stats = this.statistics();
    if (!stats || stats.totalPatients === 0) return 0;
    return Math.round((stats.genderDistribution.other / stats.totalPatients) * 100);
  }

  getAgeGroupPercentage(group: keyof DashboardStatistics['ageGroups']): number {
    const stats = this.statistics();
    if (!stats || stats.totalPatients === 0) return 0;
    return Math.round((stats.ageGroups[group] / stats.totalPatients) * 100);
  }

  private initCKDChart(data: DashboardStatistics): void {
    const ckd = data.ckdStageDistribution;
    this.ckdChartOptions.set({
      series: [ckd.stage1, ckd.stage2, ckd.stage3, ckd.stage4, ckd.stage5],
      chart: {
        type: 'donut',
        height: 320
      },
      labels: ['Stage 1', 'Stage 2', 'Stage 3', 'Stage 4', 'Stage 5'],
      colors: ['#4caf50', '#8bc34a', '#ff9800', '#f44336', '#b71c1c'],
      responsive: [{
        breakpoint: 480,
        options: {
          chart: {
            width: 280
          },
          legend: {
            position: 'bottom'
          }
        }
      }],
      legend: {
        position: 'bottom',
        horizontalAlign: 'center'
      }
    });
  }
}
