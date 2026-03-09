import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiModalComponent } from '../../../../shared/components/ui-modal/ui-modal.component';
import { PatientResponseDto } from '../../../../core/models/patient-response.dto';
import { Gender } from '../../../../core/models/gender.enum';
import { MaritalStatus } from '../../../../core/models/marital-status.enum';

@Component({
  selector: 'app-patient-view-modal',
  standalone: true,
  imports: [CommonModule, UiModalComponent],
  templateUrl: './patient-view-modal.component.html',
  styleUrls: ['./patient-view-modal.component.scss']
})
export class PatientViewModalComponent {
  @Input() patient: PatientResponseDto | null = null;
  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();

  getGenderDisplay(gender: Gender): string {
    switch (gender) {
      case Gender.Male: return 'Male';
      case Gender.Female: return 'Female';
      case Gender.Other: return 'Other';
      default: return 'Unknown';
    }
  }

  getMaritalStatusDisplay(status?: MaritalStatus): string {
    if (!status) return 'N/A';
    switch (status) {
      case MaritalStatus.Single: return 'Single';
      case MaritalStatus.Married: return 'Married';
      case MaritalStatus.Divorced: return 'Divorced';
      case MaritalStatus.Widowed: return 'Widowed';
      case MaritalStatus.Separated: return 'Separated';
      default: return 'Unknown';
    }
  }

  onClose(): void {
    this.close.emit();
  }
}
