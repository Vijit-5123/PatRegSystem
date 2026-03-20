import { Component, EventEmitter, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LabUploadService, LabUploadResponse } from '../../../../core/services/lab-upload.service';

@Component({
  selector: 'app-upload-lab-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-overlay" (click)="onCancel()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>Upload Lab Report</h3>
          <button class="close-btn" (click)="onCancel()">×</button>
        </div>

        <div class="modal-body">
          @if (!isUploading()) {
            <div class="upload-section">
              <div class="file-input-container">
                <input 
                  type="file" 
                  #fileInput
                  (change)="onFileSelected($event)"
                  accept=".pdf,.jpg,.jpeg,.png"
                  class="file-input">
                <button 
                  class="btn-upload" 
                  (click)="fileInput.click()"
                  [disabled]="isUploading()">
                  Choose File
                </button>
              </div>
              
              @if (selectedFile()) {
                <div class="file-info">
                  <p><strong>Selected:</strong> {{ selectedFile()!.name }}</p>
                  <p><strong>Size:</strong> {{ formatFileSize(selectedFile()!.size) }}</p>
                </div>
              }

              @if (errorMessage()) {
                <div class="error-message">
                  <p>{{ errorMessage() }}</p>
                </div>
              }

              <div class="supported-formats">
                <p><strong>Supported formats:</strong> PDF, JPG, JPEG, PNG</p>
                <p><strong>Maximum size:</strong> 10MB</p>
              </div>
            </div>
          }

          @if (isUploading()) {
            <div class="loading-section">
              <div class="spinner"></div>
              <p>Processing lab report with AI...</p>
              <p class="loading-subtext">This may take a few moments</p>
            </div>
          }
        </div>

        <div class="modal-footer">
          <button 
            type="button" 
            class="btn-secondary" 
            (click)="onCancel()"
            [disabled]="isUploading()">
            Cancel
          </button>
          <button 
            type="button" 
            class="btn-primary" 
            (click)="onUpload()"
            [disabled]="!selectedFile() || isUploading()">
            {{ isUploading() ? 'Processing...' : 'Upload & Extract' }}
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

    .upload-section {
      text-align: center;
    }

    .file-input-container {
      margin-bottom: 20px;
    }

    .file-input {
      display: none;
    }

    .btn-upload {
      background: #f0f0f0;
      border: 2px dashed #ccc;
      padding: 40px 20px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 16px;
      color: #666;
      width: 100%;
      transition: all 0.3s ease;
    }

    .btn-upload:hover:not(:disabled) {
      background: #e8f4fd;
      border-color: #2196F3;
      color: #2196F3;
    }

    .btn-upload:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .file-info {
      background: #f8f9fa;
      padding: 15px;
      border-radius: 6px;
      margin: 15px 0;
      text-align: left;
    }

    .file-info p {
      margin: 5px 0;
      font-size: 14px;
    }

    .supported-formats {
      margin-top: 20px;
      font-size: 12px;
      color: #666;
    }

    .supported-formats p {
      margin: 5px 0;
    }

    .loading-section {
      text-align: center;
      padding: 40px 20px;
    }

    .spinner {
      width: 40px;
      height: 40px;
      border: 4px solid #f3f3f3;
      border-top: 4px solid #2196F3;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 20px;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .loading-subtext {
      font-size: 14px;
      color: #666;
      margin-top: 10px;
    }

    .error-message {
      background: #ffebee;
      color: #c62828;
      padding: 12px;
      border-radius: 6px;
      margin: 15px 0;
      border-left: 4px solid #c62828;
    }

    .error-message p {
      margin: 0;
      font-size: 14px;
    }

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      padding: 20px;
      border-top: 1px solid #e0e0e0;
    }

    .btn-secondary, .btn-primary {
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 14px;
      transition: background-color 0.3s ease;
    }

    .btn-secondary {
      background: #f5f5f5;
      color: #333;
    }

    .btn-secondary:hover:not(:disabled) {
      background: #e0e0e0;
    }

    .btn-primary {
      background: #2196F3;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: #1976D2;
    }

    .btn-secondary:disabled, .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `]
})
export class UploadLabModalComponent {
  @Output() cancel = new EventEmitter<void>();
  @Output() success = new EventEmitter<LabUploadResponse>();

  selectedFile = signal<File | null>(null);
  isUploading = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(private labUploadService: LabUploadService) {}

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      
      // Validate file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        this.errorMessage.set('File size exceeds 10MB limit');
        return;
      }

      // Validate file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        this.errorMessage.set('Invalid file type. Please select a PDF or image file.');
        return;
      }

      this.selectedFile.set(file);
      this.errorMessage.set(null);
    }
  }

  onUpload(): void {
    const file = this.selectedFile();
    if (!file) return;

    this.isUploading.set(true);
    this.errorMessage.set(null);

    this.labUploadService.uploadLabReport(file).subscribe({
      next: (response) => {
        this.isUploading.set(false);
        console.log('Upload successful, response:', response);
        this.success.emit(response);
      },
      error: (error) => {
        this.isUploading.set(false);
        console.error('Upload failed:', error);
        
        let errorMsg = 'Failed to process lab report. Please try again.';
        if (error.error?.message) {
          errorMsg = error.error.message;
        } else if (error.message) {
          errorMsg = error.message;
        } else if (error.status === 0) {
          errorMsg = 'Unable to connect to server. Please check your connection.';
        }
        
        this.errorMessage.set(errorMsg);
      }
    });
  }

  onCancel(): void {
    if (!this.isUploading()) {
      this.cancel.emit();
    }
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}