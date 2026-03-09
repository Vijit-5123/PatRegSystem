import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { KIDNEY_FACTS } from '../../../core/constants/kidney-facts';

@Component({
  selector: 'app-kidney-facts-carousel',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule],
  templateUrl: './kidney-facts-carousel.component.html',
  styleUrls: ['./kidney-facts-carousel.component.scss']
})
export class KidneyFactsCarouselComponent implements OnInit, OnDestroy {
  currentFact = signal<string>('');
  isVisible = signal<boolean>(true);
  private intervalId?: number;
  private facts = KIDNEY_FACTS;

  ngOnInit(): void {
    this.setRandomFact();
    this.startRotation();
  }

  ngOnDestroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  private setRandomFact(): void {
    const randomIndex = Math.floor(Math.random() * this.facts.length);
    this.currentFact.set(this.facts[randomIndex]);
  }

  private startRotation(): void {
    this.intervalId = window.setInterval(() => {
      this.isVisible.set(false);
      setTimeout(() => {
        this.setRandomFact();
        this.isVisible.set(true);
      }, 600);
    }, 5000);
  }
}
