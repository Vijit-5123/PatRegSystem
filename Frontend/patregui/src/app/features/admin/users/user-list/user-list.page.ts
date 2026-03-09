import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { UserApiService } from '../../../../core/services/user-api.service';
import { UserResponseDto } from '../../../../core/models/user.models';
import { EditRoleDialogComponent } from './edit-role-dialog.component';
import Swal from 'sweetalert2';
import { Subject, combineLatest } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil, startWith } from 'rxjs/operators';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule
  ],
  templateUrl: './user-list.page.html',
  styleUrls: ['./user-list.page.scss']
})
export class UserListPage implements OnInit {
  displayedColumns: string[] = ['fullName', 'email', 'role', 'status', 'actions'];
  dataSource = new MatTableDataSource<UserResponseDto>([]);
  allUsers: UserResponseDto[] = [];
  loading = signal<boolean>(false);
  
  searchControl = new FormControl('');
  sortControl = new FormControl('default');
  private destroy$ = new Subject<void>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private userApiService: UserApiService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUsers();
    this.setupSearchAndSort();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setupSearchAndSort(): void {
    combineLatest([
      this.searchControl.valueChanges.pipe(
        startWith(''),
        debounceTime(400),
        distinctUntilChanged()
      ),
      this.sortControl.valueChanges.pipe(
        startWith('default'),
        distinctUntilChanged()
      )
    ])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([searchTerm, sortOption]) => {
        this.applyFilterAndSort(searchTerm || '', sortOption || 'default');
      });
  }

  applyFilterAndSort(searchTerm: string, sortOption: string): void {
    let filtered: UserResponseDto[];
    
    if (!searchTerm.trim()) {
      filtered = [...this.allUsers];
    } else {
      const term = searchTerm.toLowerCase().trim();
      filtered = this.allUsers.filter(user =>
        user.fullName?.toLowerCase().includes(term) ||
        user.email?.toLowerCase().includes(term) ||
        user.role?.toLowerCase().includes(term)
      );
    }

    const sorted = this.applySorting(filtered, sortOption);
    this.dataSource.data = sorted;
  }

  private applySorting(users: UserResponseDto[], sortOption: string): UserResponseDto[] {
    const usersCopy = [...users];

    switch (sortOption) {
      case 'nameAsc':
        return usersCopy.sort((a, b) => a.fullName.localeCompare(b.fullName));
      case 'nameDesc':
        return usersCopy.sort((a, b) => b.fullName.localeCompare(a.fullName));
      case 'emailAsc':
        return usersCopy.sort((a, b) => a.email.localeCompare(b.email));
      case 'emailDesc':
        return usersCopy.sort((a, b) => b.email.localeCompare(a.email));
      case 'default':
      default:
        return usersCopy;
    }
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadUsers(): void {
    this.loading.set(true);
    this.userApiService.getUsers().subscribe({
      next: (users) => {
        this.allUsers = users;
        this.dataSource.data = users;
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.snackBar.open('Failed to load users', 'Close', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.searchControl.setValue(filterValue);
  }

  navigateToCreateUser(): void {
    this.router.navigate(['/app/admin/users/create']);
  }

  openEditRoleDialog(user: UserResponseDto): void {
    const dialogRef = this.dialog.open(EditRoleDialogComponent, {
      width: '400px',
      data: { user }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.updateUserRole(user.id, result);
      }
    });
  }

  updateUserRole(userId: string, newRole: string): void {
    this.userApiService.updateUserRole(userId, { role: newRole }).subscribe({
      next: () => {
        this.snackBar.open('Role updated successfully', 'Close', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.loadUsers();
      },
      error: (error) => {
        this.snackBar.open('Failed to update role', 'Close', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  deactivateUser(user: UserResponseDto): void {
    Swal.fire({
      title: 'Deactivate User?',
      text: `Are you sure you want to deactivate ${user.fullName}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#f44336',
      cancelButtonColor: '#9e9e9e',
      confirmButtonText: 'Yes, deactivate'
    }).then((result) => {
      if (result.isConfirmed) {
        this.userApiService.deactivateUser(user.id).subscribe({
          next: () => {
            this.snackBar.open('User deactivated', 'Close', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.loadUsers();
          },
          error: (error) => {
            this.snackBar.open('Failed to deactivate user', 'Close', {
              duration: 3000,
              panelClass: ['error-snackbar']
            });
          }
        });
      }
    });
  }

  activateUser(user: UserResponseDto): void {
    this.userApiService.activateUser(user.id).subscribe({
      next: () => {
        this.snackBar.open('User activated', 'Close', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.loadUsers();
      },
      error: (error) => {
        this.snackBar.open('Failed to activate user', 'Close', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }
}
