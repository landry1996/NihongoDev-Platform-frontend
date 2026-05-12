import { Injectable } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { CvProfileDto, GeneratedPitchDto } from '../models';

@Injectable({ providedIn: 'root' })
export class CvService extends ApiService {

  createProfile(profile: Partial<CvProfileDto>): Observable<CvProfileDto> {
    return this.http.post<CvProfileDto>(`${this.baseUrl}/cv/profile`, profile);
  }

  updateProfile(profile: Partial<CvProfileDto>): Observable<CvProfileDto> {
    return this.http.put<CvProfileDto>(`${this.baseUrl}/cv/profile`, profile);
  }

  getProfile(): Observable<CvProfileDto> {
    return this.http.get<CvProfileDto>(`${this.baseUrl}/cv/profile`);
  }

  generatePitch(body: { pitchType: string }): Observable<GeneratedPitchDto> {
    return this.http.post<GeneratedPitchDto>(`${this.baseUrl}/cv/generate`, body);
  }

  generatePitchWithLlm(body: { pitchType: string; targetCompanyType?: string; additionalInstructions?: string }): Observable<GeneratedPitchDto> {
    return this.http.post<GeneratedPitchDto>(`${this.baseUrl}/cv/generate-llm`, body);
  }

  getPitches(type?: string): Observable<GeneratedPitchDto[]> {
    let params = new HttpParams();
    if (type) params = params.set('type', type);
    return this.http.get<GeneratedPitchDto[]>(`${this.baseUrl}/cv/pitches`, { params });
  }

  getLatestPitch(type?: string): Observable<GeneratedPitchDto> {
    let params = new HttpParams();
    if (type) params = params.set('type', type);
    return this.http.get<GeneratedPitchDto>(`${this.baseUrl}/cv/pitches/latest`, { params });
  }

  exportPitch(pitchId: string, format: 'MARKDOWN' | 'PLAIN_TEXT'): Observable<string> {
    const params = new HttpParams().set('format', format);
    return this.http.get(`${this.baseUrl}/cv/pitches/${pitchId}/export`, { params, responseType: 'text' });
  }
}
