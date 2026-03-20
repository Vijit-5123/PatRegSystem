import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type LabEntryMethod = 'upload' | 'manual';

@Component({
  selector: 'app-lab-method-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-overlay" (click)="onCancel()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>Add Lab Result</h3>
          <button class="close-btn" (click)="onCancel()">×</button>
        </div>

        <div class="modal-body">
          <p class="instruction">Choose how you'd like to add the lab result:</p>
          
          <div class="method-options">
            <button class="method-btn upload-btn" (click)="onMethodSelect('upload')">
              <div class="method-icon">📄</div>
              <div class="method-content">
                <h4>Upload PDF</h4>
                <p>Upload a lab report and let AI extract the values automatically</p>
              </div>
            </button>

            <button class="method-btn manual-btn" (click)="onMethodSelect('manual')">
              <div class="method-icon">✏️</div>
              <div class="method-content">
                <h4>Enter Manually</h4>
                <p>Type in the lab values yourself using the standard form</p>
              </div>
            </button>
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn-secondary" (click)="onCancel()">
            Cancel
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      border-radius: 8px;
      width: 90%;
      max-width: 500px;
      max-height: 90vh;
      overflow-y: auto;
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px;
      border-bottom: 1px solid #e0e0e0;
    }

    .modal-header h3 {
      margin: 0;
      color: #333;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 24px;
      cursor: pointer;
      color: #666;
      padding: 0;
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .close-btn:hover {
      color: #333;
    }

    .modal-body {
      padding: 20px;
    }

    .instruction {
      text-align: center;
      margin-bottom: 25px;
      color: #666;
      font-size: 16px;
    }

    .method-options {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    .method-btn {
      display: flex;
      align-items: center;
      padding: 20px;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      background: white;
      cursor: pointer;
      transition: all 0.3s ease;
      text-align: left;
      width: 100%;
    }

    .method-btn:hover {
      border-color: #2196F3;
      background: #f8f9fa;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .upload-btn:hover {
      border-color: #4CAF50;
    }

    .manual-btn:hover {
      border-color: #FF9800;
    }

    .method-icon {
      font-size: 32px;
      margin-right: 20px;
      min-width: 50px;
      text-align: center;
    }

    .method-content h4 {
      margin: 0 0 8px 0;
      color: #333;
      font-size: 18px;
      font-weight: 600;
    }

    .method-content p {
      margin: 0;
      color: #666;
      font-size: 14px;
      line-height: 1.4;
    }

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      padding: 20px;
      border-top: 1px solid #e0e0e0;
    }

    .btn-secondary {
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 14px;
      background: #f5f5f5;
      color: #333;
      transition: background-color 0.3s ease;
    }

    .btn-secondary:hover {
      background: #e0e0e0;
    }

    @media (max-width: 480px) {
      .method-btn {
        flex-direction: column;
        text-align: center;
      }

      .method-icon {
        margin-right: 0;
        margin-bottom: 10px;
      }
    }
  `]
})
export class LabMethodModalComponent {
  @Output() methodSelected = new EventEmitter<LabEntryMethod>();
  @Output() cancel = new EventEmitter<void>();

  onMethodSelect(method: LabEntryMethod): void {
    this.methodSelected.emit(method);
  }

  onCancel(): void {
    this.cancel.emit();
  }
}