import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { QuestionResponseDto, CreateQuestionDto } from '../models/assessment-question.models';

@Injectable({
  providedIn: 'root'
})
export class AssessmentQuestionApiService {
  private readonly baseUrl = `${environment.apiBaseUrl}/assessmentquestions`;

  constructor(private http: HttpClient) {}

  getByTemplateId(templateId: number): Observable<QuestionResponseDto[]> {
    return this.http.get<QuestionResponseDto[]>(`${this.baseUrl}/template/${templateId}`)
      .pipe(catchError(this.handleError));
  }

  create(dto: CreateQuestionDto): Observable<QuestionResponseDto> {
    return this.http.post<QuestionResponseDto>(this.baseUrl, dto)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('API Error:', error);
    return throwError(() => error);
  }
}
