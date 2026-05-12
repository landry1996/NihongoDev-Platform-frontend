import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { QuizDto, QuizAttemptDto, AnswerResultDto, QuizResultDto } from '../models';

@Injectable({ providedIn: 'root' })
export class QuizService extends ApiService {

  getPublishedQuizzes(): Observable<QuizDto[]> {
    return this.http.get<QuizDto[]>(`${this.baseUrl}/quizzes/published`);
  }

  getQuiz(id: string): Observable<QuizDto> {
    return this.http.get<QuizDto>(`${this.baseUrl}/quizzes/${id}`);
  }

  startQuiz(quizId: string, body: { mode: string }): Observable<QuizAttemptDto> {
    return this.http.post<QuizAttemptDto>(`${this.baseUrl}/quizzes/${quizId}/start`, body);
  }

  submitAnswer(attemptId: string, body: { questionId: string; answer: string }): Observable<AnswerResultDto> {
    return this.http.post<AnswerResultDto>(`${this.baseUrl}/quizzes/attempts/${attemptId}/answer`, body);
  }

  completeAttempt(attemptId: string): Observable<QuizResultDto> {
    return this.http.post<QuizResultDto>(`${this.baseUrl}/quizzes/attempts/${attemptId}/complete`, {});
  }

  getHistory(): Observable<QuizAttemptDto[]> {
    return this.http.get<QuizAttemptDto[]>(`${this.baseUrl}/quizzes/history`);
  }

  getResult(attemptId: string): Observable<QuizResultDto> {
    return this.http.get<QuizResultDto>(`${this.baseUrl}/quizzes/results/${attemptId}`);
  }
}
