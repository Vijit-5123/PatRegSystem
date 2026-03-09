import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { UserResponseDto } from '../../../../core/models/user.models';
import { AppRoles } from '../../../../core/constants/app-roles';

@Component({
  selector: 'app-edit-role-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule
  ],
  template: `
    <h2 mat-dialog-title>Edit User Role</h2>
    <mat-dialog-content>
      <p class="user-info">User: <strong>{{ data.user.fullName }}</strong></p>
      <p class="user-info">Email: <strong>{{ data.user.email }}</strong></p>
      
      <form [formGroup]="roleForm">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Select Role</mat-label>
          <mat-select formControlName="role">
            @for (role of roles; track role.value) {
              <mat-option [value]="role.value">{{ role.label }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="primary" (click)="onSave()" [disabled]="roleForm.invalid">
        Save
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .user-info {
      margin: 0.5rem 0;
      color: #616161;
    }

    .full-width {
      width: 100%;
      margin-top: 1rem;
    }

    mat-dialog-content {
      min-width: 300px;
    }
  `]
})
export class EditRoleDialogComponent {
  roleForm: FormGroup;
  
  roles = [
    { value: AppRoles.Admin, label: 'Admin' },
    { value: AppRoles.Doctor, label: 'Doctor' },
    { value: AppRoles.Nurse, label: 'Nurse' },
    { value: AppRoles.Receptionist, label: 'Receptionist' }
  ];

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<EditRoleDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { user: UserResponseDto }
  ) {
    this.roleForm = this.fb.group({
      role: [data.user.role, Validators.required]
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (this.roleForm.valid) {
      this.dialogRef.close(this.roleForm.value.role);
    }
  }
}
