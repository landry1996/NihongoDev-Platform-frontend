import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { CorrectionSessionDto } from '../models';

@Injectable({ providedIn: 'root' })
export class CorrectionService extends ApiService {

  submitCorrection(body: { text: string; context: string }): Observable<CorrectionSessionDto> {
    return this.http.post<CorrectionSessionDto>(`${this.baseUrl}/corrections`, body);
  }

  getHistory(): Observable<CorrectionSessionDto[]> {
    return this.http.get<CorrectionSessionDto[]>(`${this.baseUrl}/corrections/history`);
  }

  getSession(sessionId: string): Observable<CorrectionSessionDto> {
    return this.http.get<CorrectionSessionDto>(`${this.baseUrl}/corrections/${sessionId}`);
  }

  getWeaknessReport(): Observable<any> {
    return this.http.get(`${this.baseUrl}/corrections/weakness-report`);
  }
}
