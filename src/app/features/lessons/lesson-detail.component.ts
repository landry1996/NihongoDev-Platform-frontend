import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LessonService } from '../../core/services/lesson.service';
import { LessonDto } from '../../core/models';

@Component({
  selector: 'app-lesson-detail',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="lesson-detail-page">
      <!-- Back Button -->
      <a routerLink="/lessons" class="back-link">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="back-icon">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
        </svg>
        Retour aux lecons
      </a>

      <!-- Loading -->
      @if (loading()) {
        <div class="loading-container">
          <div class="spinner"></div>
          <p>Chargement de la lecon...</p>
        </div>
      }

      <!-- Content -->
      @if (!loading() && lesson()) {
        <div class="lesson-content-wrapper">
          <div class="lesson-header">
            <div class="header-meta">
              <span class="type-badge" [class]="'badge-' + lesson()!.type.toLowerCase()">{{ lesson()!.type }}</span>
              <span class="level-badge">{{ lesson()!.level }}</span>
            </div>
            <h1 class="lesson-title">{{ lesson()!.title }}</h1>
            <p class="lesson-description">{{ lesson()!.description }}</p>
          </div>

          <div class="lesson-body" [innerHTML]="lesson()!.content"></div>

          <div class="lesson-actions">
            @if (completed()) {
              <div class="success-toast">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="toast-icon">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                </svg>
                Lecon marquee comme completee !
              </div>
            } @else {
              <button class="complete-btn" (click)="markComplete()" [disabled]="completing()">
                @if (completing()) {
                  <span class="btn-spinner"></span>
                } @else {
                  Marquer comme complete
                }
              </button>
            }
          </div>
        </div>
      }

      <!-- Error -->
      @if (!loading() && !lesson()) {
        <div class="error-state">
          <p>Impossible de charger cette lecon.</p>
          <a routerLink="/lessons" class="back-btn">Retour aux lecons</a>
        </div>
      }
    </div>
  `,
  styles: [`
    .lesson-detail-page { max-width: 800px; }

    .back-link {
      display: inline-flex; align-items: center; gap: 6px;
      color: #666; text-decoration: none; font-size: 14px;
      margin-bottom: 20px; transition: color 0.2s;
    }
    .back-link:hover { color: #e74c3c; }
    .back-icon { width: 18px; height: 18px; }

    .loading-container { text-align: center; padding: 60px 20px; color: #888; }
    .spinner {
      width: 36px; height: 36px; border: 3px solid #f0f0f0;
      border-top-color: #e74c3c; border-radius: 50%;
      animation: spin 0.8s linear infinite; margin: 0 auto 12px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .lesson-content-wrapper {
      background: white; border-radius: 12px; padding: 32px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }

    .lesson-header { margin-bottom: 24px; padding-bottom: 24px; border-bottom: 1px solid #f0f0f0; }
    .header-meta { display: flex; gap: 8px; margin-bottom: 12px; }
    .type-badge {
      padding: 4px 10px; border-radius: 12px; font-size: 11px;
      font-weight: 600; text-transform: uppercase;
    }
    .badge-hiragana { background: #fde8e8; color: #c0392b; }
    .badge-katakana { background: #e8f5e9; color: #27ae60; }
    .badge-kanji { background: #fff3e0; color: #e67e22; }
    .badge-grammar { background: #e3f2fd; color: #2980b9; }
    .badge-vocabulary { background: #f3e5f5; color: #8e44ad; }
    .badge-culture { background: #fce4ec; color: #c2185b; }
    .level-badge {
      padding: 4px 10px; border-radius: 12px; font-size: 11px;
      font-weight: 600; background: #f5f5f5; color: #555;
    }

    .lesson-title { font-size: 24px; font-weight: 700; color: #1a1a2e; margin: 0 0 8px; }
    .lesson-description { font-size: 14px; color: #666; margin: 0; line-height: 1.5; }

    .lesson-body {
      font-size: 15px; line-height: 1.8; color: #333;
      margin-bottom: 32px;
    }

    .lesson-actions { padding-top: 24px; border-top: 1px solid #f0f0f0; }

    .complete-btn {
      padding: 12px 28px; background: #e74c3c; color: white;
      border: none; border-radius: 8px; font-size: 14px;
      font-weight: 600; cursor: pointer; transition: background 0.2s;
      display: inline-flex; align-items: center; gap: 8px;
    }
    .complete-btn:hover { background: #c0392b; }
    .complete-btn:disabled { opacity: 0.7; cursor: not-allowed; }

    .btn-spinner {
      width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3);
      border-top-color: white; border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    .success-toast {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 12px 20px; background: #e8f5e9; color: #27ae60;
      border-radius: 8px; font-size: 14px; font-weight: 500;
    }
    .toast-icon { width: 20px; height: 20px; }

    .error-state { text-align: center; padding: 60px 20px; color: #888; }
    .back-btn {
      display: inline-block; margin-top: 12px; padding: 10px 20px;
      background: #e74c3c; color: white; border-radius: 8px;
      text-decoration: none; font-size: 14px;
    }
  `],
})
export class LessonDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private lessonService = inject(LessonService);

  lesson = signal<LessonDto | null>(null);
  loading = signal(true);
  completing = signal(false);
  completed = signal(false);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.lessonService.getLesson(id).subscribe({
        next: (data) => {
          this.lesson.set(data);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
        },
      });
    }
  }

  markComplete() {
    const lesson = this.lesson();
    if (!lesson) return;

    this.completing.set(true);
    this.lessonService.completeLesson(lesson.id).subscribe({
      next: () => {
        this.completing.set(false);
        this.completed.set(true);
      },
      error: () => {
        this.completing.set(false);
      },
    });
  }
}
