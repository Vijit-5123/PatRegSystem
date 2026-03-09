import { AbstractControl, ValidationErrors, ValidatorFn, AsyncValidatorFn } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { map, catchError, debounceTime, switchMap, first } from 'rxjs/operators';
import { PatientApiService } from '../services/patient-api.service';

export class PatientValidators {
  
  // Date of Birth cannot be in future
  static futureDateValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }
      
      const inputDate = new Date(control.value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (inputDate > today) {
        return { futureDate: { message: 'Date of birth cannot be in the future' } };
      }
      
      return null;
    };
  }

  // Age must be realistic (0-120 years)
  static ageRangeValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }
      
      const birthDate = new Date(control.value);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      
      let actualAge = age;
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        actualAge--;
      }
      
      if (actualAge < 0 || actualAge > 120) {
        return { invalidAge: { message: 'Invalid date of birth' } };
      }
      
      return null;
    };
  }

  // SSN format: XXX-XX-XXXX
  static ssnFormatValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null; // Optional field
      }
      
      const ssnPattern = /^\d{3}-\d{2}-\d{4}$/;
      
      if (!ssnPattern.test(control.value)) {
        return { invalidSSN: { message: 'SSN must be in format XXX-XX-XXXX' } };
      }
      
      return null;
    };
  }

  // Phone format validation
  static phoneFormatValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }
      
      // Remove all non-digit characters for validation
      const digitsOnly = control.value.replace(/\D/g, '');
      
      if (digitsOnly.length !== 10) {
        return { invalidPhone: { message: 'Phone must be 10 digits' } };
      }
      
      return null;
    };
  }

  // ZIP code format: 12345 or 12345-6789
  static zipCodeFormatValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }
      
      const zipPattern = /^\d{5}(-\d{4})?$/;
      
      if (!zipPattern.test(control.value)) {
        return { invalidZip: { message: 'ZIP must be 5 digits or 5+4 format' } };
      }
      
      return null;
    };
  }

  // Trim whitespace and check if empty
  static noWhitespaceValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }
      
      const trimmed = control.value.trim();
      
      if (trimmed.length === 0) {
        return { whitespace: { message: 'Field cannot contain only spaces' } };
      }
      
      return null;
    };
  }

  // Async email uniqueness validator
  static emailUniquenessValidator(
    patientApiService: PatientApiService,
    currentPatientId?: number
  ): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value) {
        return of(null);
      }

      return of(control.value).pipe(
        debounceTime(500), // Wait 500ms after user stops typing
        switchMap(email => 
          patientApiService.getAllPatients().pipe(
            map(patients => {
              const emailExists = patients.some(p => 
                p.email.toLowerCase() === email.toLowerCase() && 
                p.id !== currentPatientId
              );
              
              return emailExists 
                ? { emailExists: { message: 'Email already exists' } } 
                : null;
            }),
            catchError(() => of(null)) // On error, allow submission
          )
        ),
        first()
      );
    };
  }
}
