import { Injectable } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { LessonDto } from '../models';

@Injectable({ providedIn: 'root' })
export class LessonService extends ApiService {

  getLessons(params?: { type?: string; level?: string; published?: boolean }): Observable<LessonDto[]> {
    let httpParams = new HttpParams();
    if (params?.type) httpParams = httpParams.set('type', params.type);
    if (params?.level) httpParams = httpParams.set('level', params.level);
    if (params?.published !== undefined) httpParams = httpParams.set('published', String(params.published));
    return this.http.get<LessonDto[]>(`${this.baseUrl}/lessons`, { params: httpParams });
  }

  getLesson(id: string): Observable<LessonDto> {
    return this.http.get<LessonDto>(`${this.baseUrl}/lessons/${id}`);
  }

  completeLesson(id: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/lessons/${id}/complete`, {});
  }
}
