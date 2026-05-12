import { Injectable } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { VocabularyDto, VocabularyMasteryDto, QuizDto } from '../models';

@Injectable({ providedIn: 'root' })
export class VocabularyService extends ApiService {

  getVocabulary(params?: { category?: string; level?: string }): Observable<VocabularyDto[]> {
    let httpParams = new HttpParams();
    if (params?.category) httpParams = httpParams.set('category', params.category);
    if (params?.level) httpParams = httpParams.set('level', params.level);
    return this.http.get<VocabularyDto[]>(`${this.baseUrl}/vocabulary`, { params: httpParams });
  }

  getDueReviews(): Observable<VocabularyDto[]> {
    return this.http.get<VocabularyDto[]>(`${this.baseUrl}/vocabulary/review/due`);
  }

  submitReview(body: { vocabularyId: string; quality: number }): Observable<VocabularyMasteryDto> {
    return this.http.post<VocabularyMasteryDto>(`${this.baseUrl}/vocabulary/review`, body);
  }

  generateQuiz(body: { quizType: string; count: number; level: string }): Observable<QuizDto> {
    return this.http.post<QuizDto>(`${this.baseUrl}/vocabulary/quiz/generate`, body);
  }
}
