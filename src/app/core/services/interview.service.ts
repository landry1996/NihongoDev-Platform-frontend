import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { InterviewSessionDto, InterviewQuestionDto, InterviewAnswerResultDto } from '../models';

@Injectable({ providedIn: 'root' })
export class InterviewService extends ApiService {

  startInterview(body: { interviewType: string; difficulty: string }): Observable<InterviewSessionDto> {
    return this.http.post<InterviewSessionDto>(`${this.baseUrl}/interviews/start`, body);
  }

  getNextQuestion(sessionId: string): Observable<InterviewQuestionDto> {
    return this.http.get<InterviewQuestionDto>(`${this.baseUrl}/interviews/${sessionId}/next-question`);
  }

  submitAnswer(sessionId: string, body: { questionId: string; answer: string }): Observable<InterviewAnswerResultDto> {
    return this.http.post<InterviewAnswerResultDto>(`${this.baseUrl}/interviews/${sessionId}/answer`, body);
  }

  completeInterview(sessionId: string): Observable<InterviewSessionDto> {
    return this.http.post<InterviewSessionDto>(`${this.baseUrl}/interviews/${sessionId}/complete`, {});
  }

  getHistory(): Observable<InterviewSessionDto[]> {
    return this.http.get<InterviewSessionDto[]>(`${this.baseUrl}/interviews/history`);
  }

  getSession(sessionId: string): Observable<InterviewSessionDto> {
    return this.http.get<InterviewSessionDto>(`${this.baseUrl}/interviews/${sessionId}`);
  }
}
