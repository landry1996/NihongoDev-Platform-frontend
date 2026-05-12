import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LessonService } from '../../core/services/lesson.service';
import { LessonDto } from '../../core/models';

@Component({
  selector: 'app-lessons',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="lessons-page">
      <div class="page-header">
        <h1 class="page-title">Lecons</h1>
        <p class="page-subtitle">Explorez nos lecons de japonais technique</p>
      </div>

      <!-- Filters -->
      <div class="filters-section">
        <div class="filter-group">
          <span class="filter-label">Type</span>
          <div class="filter-buttons">
            <button class="filter-btn" [class.active]="selectedType() === ''" (click)="filterByType('')">Tout</button>
            @for (type of types; track type) {
              <button class="filter-btn" [class.active]="selectedType() === type" (click)="filterByType(type)">
                {{ typeLabels[type] }}
              </button>
            }
          </div>
        </div>
        <div class="filter-group">
          <span class="filter-label">Niveau</span>
          <div class="filter-buttons">
            <button class="filter-btn" [class.active]="selectedLevel() === ''" (click)="filterByLevel('')">Tout</button>
            @for (level of levels; track level) {
              <button class="filter-btn" [class.active]="selectedLevel() === level" (click)="filterByLevel(level)">
                {{ level }}
              </button>
            }
          </div>
        </div>
      </div>

      <!-- Loading -->
      @if (loading()) {
        <div class="loading-container">
          <div class="spinner"></div>
          <p>Chargement des lecons...</p>
        </div>
      }

      <!-- Empty State -->
      @if (!loading() && lessons().length === 0) {
        <div class="empty-state">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="empty-icon">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
          </svg>
          <p>Aucune lecon trouvee pour ces filtres.</p>
        </div>
      }

      <!-- Lessons Grid -->
      @if (!loading() && lessons().length > 0) {
        <div class="lessons-grid">
          @for (lesson of lessons(); track lesson.id) {
            <a [routerLink]="['/lessons', lesson.id]" class="lesson-card">
              <div class="card-header">
                <span class="type-badge" [class]="'badge-' + lesson.type.toLowerCase()">{{ typeLabels[lesson.type] || lesson.type }}</span>
                <span class="level-badge">{{ lesson.level }}</span>
              </div>
              <h3 class="card-title">{{ lesson.title }}</h3>
              <p class="card-description">{{ truncate(lesson.description) }}</p>
              <div class="card-footer">
                <span class="card-order">#{{ lesson.orderIndex }}</span>
                <span class="card-arrow">→</span>
              </div>
            </a>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .lessons-page { max-width: 1200px; }

    .page-header { margin-bottom: 24px; }
    .page-title { font-size: 28px; font-weight: 700; color: #1a1a2e; margin: 0; }
    .page-subtitle { color: #666; margin-top: 4px; font-size: 14px; }

    .filters-section {
      background: white; border-radius: 12px; padding: 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04); margin-bottom: 24px;
    }
    .filter-group { margin-bottom: 12px; }
    .filter-group:last-child { margin-bottom: 0; }
    .filter-label { font-size: 12px; font-weight: 600; color: #888; text-transform: uppercase; margin-bottom: 8px; display: block; }
    .filter-buttons { display: flex; flex-wrap: wrap; gap: 8px; }
    .filter-btn {
      padding: 6px 14px; border-radius: 20px; border: 1px solid #e0e0e0;
      background: white; font-size: 13px; color: #555; cursor: pointer;
      transition: all 0.2s;
    }
    .filter-btn:hover { border-color: #e74c3c; color: #e74c3c; }
    .filter-btn.active { background: #e74c3c; color: white; border-color: #e74c3c; }

    .loading-container { text-align: center; padding: 60px 20px; color: #888; }
    .spinner {
      width: 36px; height: 36px; border: 3px solid #f0f0f0;
      border-top-color: #e74c3c; border-radius: 50%;
      animation: spin 0.8s linear infinite; margin: 0 auto 12px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .empty-state { text-align: center; padding: 60px 20px; color: #888; }
    .empty-icon { width: 48px; height: 48px; margin: 0 auto 12px; display: block; }

    .lessons-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
    }

    .lesson-card {
      background: white; border-radius: 12px; padding: 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
      text-decoration: none; color: inherit;
      transition: transform 0.2s, box-shadow 0.2s;
      display: flex; flex-direction: column;
    }
    .lesson-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(0,0,0,0.08);
    }

    .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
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

    .card-title { font-size: 16px; font-weight: 600; color: #1a1a2e; margin: 0 0 8px; }
    .card-description { font-size: 13px; color: #666; line-height: 1.5; flex: 1; margin: 0; }

    .card-footer {
      display: flex; justify-content: space-between; align-items: center;
      margin-top: 16px; padding-top: 12px; border-top: 1px solid #f0f0f0;
    }
    .card-order { font-size: 12px; color: #999; }
    .card-arrow { font-size: 18px; color: #e74c3c; }

    @media (max-width: 768px) {
      .lessons-grid { grid-template-columns: 1fr; }
      .filter-buttons { gap: 6px; }
      .filter-btn { padding: 5px 10px; font-size: 12px; }
    }
  `],
})
export class LessonsComponent implements OnInit {
  private lessonService = inject(LessonService);

  lessons = signal<LessonDto[]>([]);
  loading = signal(true);
  selectedType = signal('');
  selectedLevel = signal('');

  types = ['HIRAGANA', 'KATAKANA', 'KANJI', 'GRAMMAR', 'VOCABULARY', 'CULTURE'];
  levels = ['N5', 'N4', 'N3', 'N2', 'N1'];

  typeLabels: Record<string, string> = {
    HIRAGANA: 'Hiragana',
    KATAKANA: 'Katakana',
    KANJI: 'Kanji',
    GRAMMAR: 'Grammaire',
    VOCABULARY: 'Vocabulaire',
    CULTURE: 'Culture',
  };

  ngOnInit() {
    this.fetchLessons();
  }

  filterByType(type: string) {
    this.selectedType.set(type);
    this.fetchLessons();
  }

  filterByLevel(level: string) {
    this.selectedLevel.set(level);
    this.fetchLessons();
  }

  truncate(text: string, length = 100): string {
    if (!text) return '';
    return text.length > length ? text.substring(0, length) + '...' : text;
  }

  private fetchLessons() {
    this.loading.set(true);
    const params: { type?: string; level?: string; published?: boolean } = { published: true };
    if (this.selectedType()) params.type = this.selectedType();
    if (this.selectedLevel()) params.level = this.selectedLevel();

    this.lessonService.getLessons(params).subscribe({
      next: (data) => {
        this.lessons.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.lessons.set([]);
        this.loading.set(false);
      },
    });
  }
}
