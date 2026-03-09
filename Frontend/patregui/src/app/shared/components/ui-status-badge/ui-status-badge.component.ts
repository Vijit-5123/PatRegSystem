import { Component, Input } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-ui-status-badge',
  standalone: true,
  imports: [MatChipsModule],
  templateUrl: './ui-status-badge.component.html',
  styleUrls: ['./ui-status-badge.component.scss']
})
export class UiStatusBadgeComponent {
  @Input() status: string = '';
}
