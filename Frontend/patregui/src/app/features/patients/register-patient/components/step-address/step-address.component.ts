import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { US_STATES } from '../../../../../core/constants/us-states';
import { US_CITIES } from '../../../../../core/constants/us-cities';

@Component({
  selector: 'app-step-address',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './step-address.component.html',
  styleUrls: ['./step-address.component.scss']
})
export class StepAddressComponent implements OnInit, OnDestroy {
  @Input() formGroup!: FormGroup;
  @Input() isZipLoading = false;
  @Input() zipLookupError = '';
  
  usStates = US_STATES;
  filteredCities: string[] = [];
  showCitySuggestions = false;
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.setupCityAutocomplete();
    this.setupStateChangeListener();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupCityAutocomplete(): void {
    this.formGroup.get('city')?.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(value => {
        this.filterCities(value);
      });
  }

  private setupStateChangeListener(): void {
    this.formGroup.get('state')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.filteredCities = [];
        this.showCitySuggestions = false;
      });
  }

  private filterCities(searchTerm: string): void {
    if (!searchTerm || searchTerm.trim().length === 0) {
      this.filteredCities = [];
      this.showCitySuggestions = false;
      return;
    }

    const selectedState = this.formGroup.get('state')?.value;
    if (!selectedState) {
      this.filteredCities = [];
      this.showCitySuggestions = false;
      return;
    }

    const term = searchTerm.toLowerCase().trim();
    this.filteredCities = US_CITIES
      .filter(city => 
        city.state === selectedState && 
        city.name.toLowerCase().includes(term)
      )
      .map(city => city.name)
      .slice(0, 8);

    this.showCitySuggestions = this.filteredCities.length > 0;
  }

  selectCity(city: string): void {
    this.formGroup.patchValue({ city }, { emitEvent: false });
    this.showCitySuggestions = false;
  }

  hideCitySuggestionsWithDelay(): void {
    setTimeout(() => {
      this.showCitySuggestions = false;
    }, 200);
  }

  onCityFocus(): void {
    const cityValue = this.formGroup.get('city')?.value;
    if (cityValue && this.filteredCities.length > 0) {
      this.showCitySuggestions = true;
    }
  }
}
