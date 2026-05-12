import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { UserProgressDto, ModuleProgressDto, LearningActivityDto, UserStatisticsDto } from '../models';

@Injectable({ providedIn: 'root' })
export class ProgressService extends ApiService {

  getMyProgress(): Observable<UserProgressDto> {
    return this.http.get<UserProgressDto>(`${this.baseUrl}/progress/me`);
  }

  getModuleProgress(): Observable<ModuleProgressDto[]> {
    return this.http.get<ModuleProgressDto[]>(`${this.baseUrl}/progress/me/modules`);
  }

  getActivities(): Observable<LearningActivityDto[]> {
    return this.http.get<LearningActivityDto[]>(`${this.baseUrl}/progress/me/activities`);
  }

  getStatistics(): Observable<UserStatisticsDto> {
    return this.http.get<UserStatisticsDto>(`${this.baseUrl}/progress/me/statistics`);
  }

  getWeakAreas(): Observable<any> {
    return this.http.get(`${this.baseUrl}/progress/me/weak-areas`);
  }

  getRecommendations(): Observable<any> {
    return this.http.get(`${this.baseUrl}/progress/me/recommendations`);
  }
}
