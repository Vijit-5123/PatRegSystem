import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-ui-stat-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-stat-card.component.html',
  styleUrls: ['./ui-stat-card.component.scss']
})
export class UiStatCardComponent implements OnChanges {
  @Input() label: string = '';
  @Input() value: number | string = 0;
  @Input() type: 'primary' | 'success' | 'info' = 'primary';
  @Input() icon: string = '';

  safeIcon!: SafeHtml;

  constructor(private sanitizer: DomSanitizer) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['icon'] && this.icon) {
      this.safeIcon = this.sanitizer.bypassSecurityTrustHtml(this.icon);
    }
  }

  get iconColor(): string {
    switch (this.type) {
      case 'primary': return 'var(--primary)';
      case 'success': return 'var(--success)';
      case 'info': return '#14b8a6';
      default: return 'var(--primary)';
    }
  }
}
