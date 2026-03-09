import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { Gender } from '../../../../../core/models/gender.enum';
import { MaritalStatus } from '../../../../../core/models/marital-status.enum';
import { DoctorDto } from '../../../../../core/services/user-api.service';

@Component({
  selector: 'app-step-basic-info',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule
  ],
  templateUrl: './step-basic-info.component.html',
  styleUrls: ['./step-basic-info.component.scss']
})
export class StepBasicInfoComponent {
  @Input() formGroup!: FormGroup;
  @Input() doctors: DoctorDto[] = [];

  genderOptions = [
    { label: 'Male', value: Gender.Male },
    { label: 'Female', value: Gender.Female },
    { label: 'Other', value: Gender.Other }
  ];

  maritalStatusOptions = [
    { label: 'Single', value: MaritalStatus.Single },
    { label: 'Married', value: MaritalStatus.Married },
    { label: 'Divorced', value: MaritalStatus.Divorced },
    { label: 'Widowed', value: MaritalStatus.Widowed },
    { label: 'Separated', value: MaritalStatus.Separated }
  ];

  raceOptions = [
    'White',
    'Black or African American',
    'Asian',
    'Native Hawaiian or Other Pacific Islander',
    'American Indian or Alaska Native',
    'Hispanic or Latino',
    'Other',
    'Prefer not to say'
  ];
}
