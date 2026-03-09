import { Component, OnInit, signal, ViewChild, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { ApplicationApiService } from '../../../core/services/application-api.service';
import { ApplicationDto, ApplicationStatus } from '../../../core/models/application.models';
import { CreateUserDialogComponent } from './create-user-dialog.component';
import Swal from 'sweetalert2';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-admin-applications',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDialogModule
  ],
  templateUrl: './applications.page.html',
  styleUrls: ['./applications.page.scss']
})
export class AdminApplicationsPage implements OnInit, OnDestroy {
  displayedColumns: string[] = ['fullName', 'email', 'roleRequested', 'createdAt', 'status', 'actions'];
  dataSource = new MatTableDataSource<ApplicationDto>([]);
  loading = signal<boolean>(false);
  ApplicationStatus = ApplicationStatus;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  private destroy$ = new Subject<void>();

  constructor(
    private applicationApiService: ApplicationApiService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadApplications();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadApplications(): void {
    this.loading.set(true);
    this.applicationApiService.getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (applications: ApplicationDto[]) => {
          const sorted = applications.sort((a: ApplicationDto, b: ApplicationDto) => 
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          this.dataSource.data = sorted;
          this.loading.set(false);
        },
        error: (error: any) => {
          this.loading.set(false);
          this.snackBar.open('Failed to load applications', 'Close', {
            duration: 3000,
            panelClass: ['error-snackbar']
          });
        }
      });
  }

  getStatusClass(status: ApplicationStatus): string {
    switch (status) {
      case ApplicationStatus.Pending:
        return 'status-pending';
      case ApplicationStatus.Approved:
        return 'status-approved';
      case ApplicationStatus.Rejected:
        return 'status-rejected';
      default:
        return '';
    }
  }

  getStatusLabel(status: ApplicationStatus): string {
    switch (status) {
      case ApplicationStatus.Pending:
        return 'Pending';
      case ApplicationStatus.Approved:
        return 'Approved';
      case ApplicationStatus.Rejected:
        return 'Rejected';
      default:
        return 'Unknown';
    }
  }

  isPending(status: ApplicationStatus): boolean {
    return status === ApplicationStatus.Pending;
  }

  approve(application: ApplicationDto): void {
    Swal.fire({
      title: 'Approve Application?',
      text: `Approve ${application.fullName}'s application for ${application.roleRequested}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#4caf50',
      cancelButtonColor: '#9e9e9e',
      confirmButtonText: 'Yes, approve'
    }).then((result) => {
      if (result.isConfirmed) {
        this.applicationApiService.approve(application.id)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: () => {
              this.snackBar.open('Application approved', 'Close', {
                duration: 2000,
                panelClass: ['success-snackbar']
              });
              this.loadApplications();
            },
            error: () => {
              this.snackBar.open('Failed to approve application', 'Close', {
                duration: 3000,
                panelClass: ['error-snackbar']
              });
            }
          });
      }
    });
  }

  reject(application: ApplicationDto): void {
    Swal.fire({
      title: 'Reject Application?',
      text: `Reject ${application.fullName}'s application?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#f44336',
      cancelButtonColor: '#9e9e9e',
      confirmButtonText: 'Yes, reject'
    }).then((result) => {
      if (result.isConfirmed) {
        this.applicationApiService.reject(application.id)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: () => {
              this.snackBar.open('Application rejected', 'Close', {
                duration: 2000,
                panelClass: ['success-snackbar']
              });
              this.loadApplications();
            },
            error: () => {
              this.snackBar.open('Failed to reject application', 'Close', {
                duration: 3000,
                panelClass: ['error-snackbar']
              });
            }
          });
      }
    });
  }

  delete(application: ApplicationDto): void {
    Swal.fire({
      title: 'Delete Application?',
      text: `Delete ${application.fullName}'s application record?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#f44336',
      cancelButtonColor: '#9e9e9e',
      confirmButtonText: 'Yes, delete'
    }).then((result) => {
      if (result.isConfirmed) {
        this.applicationApiService.delete(application.id)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: () => {
              this.snackBar.open('Application deleted', 'Close', {
                duration: 2000,
                panelClass: ['success-snackbar']
              });
              this.loadApplications();
            },
            error: () => {
              this.snackBar.open('Failed to delete application', 'Close', {
                duration: 3000,
                panelClass: ['error-snackbar']
              });
            }
          });
      }
    });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  addUser(application: ApplicationDto): void {
    const dialogRef = this.dialog.open(CreateUserDialogComponent, {
      width: '500px',
      data: { application }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadApplications();
      }
    });
  }
}
