import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ProgressService } from '../../core/services/progress.service';
import { UserProgressDto, ModuleProgressDto, UserStatisticsDto, LearningActivityDto } from '../../core/models';

@Component({
  selector: 'app-progress',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="progress-page">
      <!-- Loading State -->
      @if (loading()) {
        <div class="loading-container">
          <div class="spinner"></div>
          <p>Chargement de votre progression...</p>
        </div>
      } @else {
        <!-- Header Stats -->
        <div class="header-stats">
          <div class="header-stat-card">
            <span class="header-stat-value">{{ progress()?.level || 'N5' }}</span>
            <span class="header-stat-label">Niveau</span>
          </div>
          <div class="header-stat-card">
            <span class="header-stat-value">{{ progress()?.totalXp || 0 }}</span>
            <span class="header-stat-label">XP Total</span>
          </div>
          <div class="header-stat-card accent">
            <span class="header-stat-value">{{ progress()?.currentStreak || 0 }}</span>
            <span class="header-stat-label">Jours de serie</span>
          </div>
          <div class="header-stat-card">
            <span class="header-stat-value">{{ progress()?.globalScore || 0 }}%</span>
            <span class="header-stat-label">Score global</span>
          </div>
        </div>

        <!-- Module Progress -->
        <h2 class="section-title">Progression par module</h2>
        <div class="modules-grid">
          @for (mod of modules(); track mod.moduleType) {
            <div class="module-progress-card">
              <div class="module-header">
                <span class="module-icon">{{ getModuleIcon(mod.moduleType) }}</span>
                <span class="module-type">{{ getModuleLabel(mod.moduleType) }}</span>
                <span class="module-badge" [class]="'badge-' + mod.status.toLowerCase()">{{ mod.status }}</span>
              </div>
              <div class="module-score">
                <span class="score-label">Score moyen</span>
                <span class="score-value">{{ mod.averageScore }}%</span>
              </div>
              <div class="progress-bar-container">
                <div class="progress-bar-fill" [style.width.%]="mod.averageScore"></div>
              </div>
              <div class="module-meta">
                <span>Completion: {{ mod.completionPercentage }}%</span>
                <span>{{ mod.activitiesCount }} activites</span>
              </div>
            </div>
          }
        </div>

        <!-- Statistics Section -->
        @if (statistics()) {
          <h2 class="section-title">Statistiques</h2>
          <div class="stats-grid">
            <div class="stat-block">
              <span class="stat-period">7 derniers jours</span>
              <span class="stat-avg">{{ statistics()!.averageScore7d }}%</span>
            </div>
            <div class="stat-block">
              <span class="stat-period">30 derniers jours</span>
              <span class="stat-avg">{{ statistics()!.averageScore30d }}%</span>
            </div>
            <div class="stat-block">
              <span class="stat-period">Tout le temps</span>
              <span class="stat-avg">{{ statistics()!.averageScoreAllTime }}%</span>
            </div>
            <div class="stat-block">
              <span class="stat-period">Velocite</span>
              <span class="stat-avg">{{ statistics()!.velocity }}</span>
            </div>
            <div class="stat-block">
              <span class="stat-period">Consistance</span>
              <span class="stat-avg">{{ statistics()!.consistency }}%</span>
            </div>
            <div class="stat-block">
              <span class="stat-period">Tendance</span>
              <span class="stat-avg trend-value">
                <span class="trend-arrow" [class]="'trend-' + statistics()!.trend.toLowerCase()">
                  @switch (statistics()!.trend) {
                    @case ('UP') { &#9650; }
                    @case ('DOWN') { &#9660; }
                    @default { &#9644; }
                  }
                </span>
                {{ statistics()!.trend }}
              </span>
            </div>
          </div>
        }

        <!-- Activity Timeline -->
        <h2 class="section-title">Activite recente</h2>
        <div class="timeline">
          @for (activity of activities(); track activity.id) {
            <div class="timeline-item">
              <div class="timeline-icon" [class]="'icon-' + activity.activityType.toLowerCase()">
                {{ getActivityIcon(activity.activityType) }}
              </div>
              <div class="timeline-content">
                <span class="timeline-type">{{ getActivityLabel(activity.activityType) }}</span>
                @if (activity.score !== undefined && activity.score !== null) {
                  <span class="timeline-score">Score: {{ activity.score }}%</span>
                }
                <span class="timeline-xp">+{{ activity.xpEarned }} XP</span>
              </div>
              <div class="timeline-date">{{ activity.occurredAt | date:'dd/MM/yyyy HH:mm' }}</div>
            </div>
          }
          @if (activities().length === 0) {
            <div class="empty-state">Aucune activite recente</div>
          }
        </div>

        <!-- Weak Areas & Recommendations -->
        <div class="bottom-sections">
          <div class="weak-areas-card">
            <h2 class="section-title">Points faibles</h2>
            @if (weakAreas().length > 0) {
              <ul class="weak-list">
                @for (area of weakAreas(); track area) {
                  <li class="weak-item">
                    <span class="weak-dot"></span>
                    <span>{{ area }}</span>
                  </li>
                }
              </ul>
            } @else {
              <div class="empty-state">Aucun point faible identifie</div>
            }
          </div>
          <div class="recommendations-card">
            <h2 class="section-title">Recommandations</h2>
            @if (recommendations().length > 0) {
              <ul class="reco-list">
                @for (reco of recommendations(); track reco) {
                  <li class="reco-item">
                    <span class="reco-dot"></span>
                    <span>{{ reco }}</span>
                  </li>
                }
              </ul>
            } @else {
              <div class="empty-state">Aucune recommandation pour le moment</div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .progress-page { max-width: 1200px; }

    .loading-container {
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; min-height: 300px; gap: 16px; color: #666;
    }
    .spinner {
      width: 40px; height: 40px; border: 4px solid #f0f0f0;
      border-top-color: #e74c3c; border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .header-stats {
      display: grid; grid-template-columns: repeat(4, 1fr);
      gap: 16px; margin-bottom: 32px;
    }
    .header-stat-card {
      background: white; border-radius: 12px; padding: 24px;
      text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.04);
      display: flex; flex-direction: column; gap: 4px;
    }
    .header-stat-card.accent {
      background: linear-gradient(135deg, #c0392b, #e74c3c); color: white;
    }
    .header-stat-card.accent .header-stat-label { color: rgba(255,255,255,0.8); }
    .header-stat-value { font-size: 32px; font-weight: 700; color: #1a1a2e; }
    .header-stat-card.accent .header-stat-value { color: white; }
    .header-stat-label { font-size: 13px; color: #888; }

    .section-title {
      font-size: 18px; font-weight: 600; color: #1a1a2e;
      margin: 0 0 16px;
    }

    .modules-grid {
      display: grid; grid-template-columns: repeat(3, 1fr);
      gap: 16px; margin-bottom: 32px;
    }
    .module-progress-card {
      background: white; border-radius: 12px; padding: 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }
    .module-header {
      display: flex; align-items: center; gap: 8px; margin-bottom: 12px;
    }
    .module-icon { font-size: 20px; }
    .module-type { font-size: 14px; font-weight: 600; color: #1a1a2e; flex: 1; }
    .module-badge {
      font-size: 10px; font-weight: 600; padding: 2px 8px;
      border-radius: 10px; text-transform: uppercase;
    }
    .badge-completed { background: #e8f5e9; color: #27ae60; }
    .badge-in_progress { background: #fff3e0; color: #e67e22; }
    .badge-not_started { background: #f0f0f0; color: #888; }

    .module-score {
      display: flex; justify-content: space-between;
      align-items: center; margin-bottom: 8px;
    }
    .score-label { font-size: 12px; color: #888; }
    .score-value { font-size: 16px; font-weight: 700; color: #e74c3c; }

    .progress-bar-container {
      width: 100%; height: 8px; background: #f0f0f0;
      border-radius: 4px; overflow: hidden; margin-bottom: 8px;
    }
    .progress-bar-fill {
      height: 100%; background: linear-gradient(90deg, #e74c3c, #f39c12);
      border-radius: 4px; transition: width 0.5s ease;
    }

    .module-meta {
      display: flex; justify-content: space-between;
      font-size: 11px; color: #888;
    }

    .stats-grid {
      display: grid; grid-template-columns: repeat(3, 1fr);
      gap: 16px; margin-bottom: 32px;
    }
    .stat-block {
      background: white; border-radius: 12px; padding: 20px;
      text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.04);
      display: flex; flex-direction: column; gap: 4px;
    }
    .stat-period { font-size: 12px; color: #888; }
    .stat-avg { font-size: 24px; font-weight: 700; color: #1a1a2e; }

    .trend-value { display: flex; align-items: center; justify-content: center; gap: 6px; }
    .trend-arrow { font-size: 16px; }
    .trend-up { color: #27ae60; }
    .trend-down { color: #e74c3c; }
    .trend-stable { color: #f39c12; }

    .timeline {
      background: white; border-radius: 12px; padding: 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04); margin-bottom: 32px;
    }
    .timeline-item {
      display: flex; align-items: center; gap: 12px;
      padding: 12px 0; border-bottom: 1px solid #f0f0f0;
    }
    .timeline-item:last-child { border-bottom: none; }

    .timeline-icon {
      width: 36px; height: 36px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 14px; flex-shrink: 0;
    }
    .icon-lesson { background: #fde8e8; }
    .icon-quiz { background: #e3f2fd; }
    .icon-interview { background: #fff3e0; }
    .icon-correction { background: #e8f5e9; }
    .icon-vocabulary { background: #f3e5f5; }
    .icon-cultural { background: #fce4ec; }

    .timeline-content {
      flex: 1; display: flex; flex-direction: column; gap: 2px;
    }
    .timeline-type { font-size: 14px; font-weight: 500; color: #1a1a2e; }
    .timeline-score { font-size: 12px; color: #666; }
    .timeline-xp { font-size: 12px; color: #27ae60; font-weight: 600; }
    .timeline-date { font-size: 11px; color: #888; white-space: nowrap; }

    .bottom-sections {
      display: grid; grid-template-columns: 1fr 1fr; gap: 16px;
    }
    .weak-areas-card, .recommendations-card {
      background: white; border-radius: 12px; padding: 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }
    .weak-list, .reco-list {
      list-style: none; padding: 0; margin: 0;
    }
    .weak-item, .reco-item {
      display: flex; align-items: center; gap: 8px;
      padding: 8px 0; font-size: 13px; color: #444;
      border-bottom: 1px solid #f0f0f0;
    }
    .weak-item:last-child, .reco-item:last-child { border-bottom: none; }
    .weak-dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: #e74c3c; flex-shrink: 0;
    }
    .reco-dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: #27ae60; flex-shrink: 0;
    }
    .empty-state {
      text-align: center; color: #888; font-size: 14px; padding: 20px;
    }
  `]
})
export class ProgressComponent implements OnInit {
  private progressService = inject(ProgressService);

  loading = signal(true);
  progress = signal<UserProgressDto | null>(null);
  modules = signal<ModuleProgressDto[]>([]);
  statistics = signal<UserStatisticsDto | null>(null);
  activities = signal<LearningActivityDto[]>([]);
  weakAreas = signal<string[]>([]);
  recommendations = signal<string[]>([]);

  ngOnInit() {
    this.loadData();
  }

  private loadData() {
    this.loading.set(true);

    this.progressService.getMyProgress().subscribe({
      next: (data) => this.progress.set(data),
      error: () => {}
    });

    this.progressService.getModuleProgress().subscribe({
      next: (data) => this.modules.set(data),
      error: () => {}
    });

    this.progressService.getStatistics().subscribe({
      next: (data) => this.statistics.set(data),
      error: () => {}
    });

    this.progressService.getActivities().subscribe({
      next: (data) => {
        this.activities.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });

    this.progressService.getWeakAreas().subscribe({
      next: (data) => this.weakAreas.set(Array.isArray(data) ? data : []),
      error: () => {}
    });

    this.progressService.getRecommendations().subscribe({
      next: (data) => this.recommendations.set(Array.isArray(data) ? data : []),
      error: () => {}
    });
  }

  getModuleIcon(type: string): string {
    const icons: Record<string, string> = {
      LESSON: '📖', QUIZ: '📝', INTERVIEW: '🎤',
      CORRECTION: '✏️', VOCABULARY: '🔤', CULTURAL: '🏯'
    };
    return icons[type] || '📌';
  }

  getModuleLabel(type: string): string {
    const labels: Record<string, string> = {
      LESSON: 'Lecons', QUIZ: 'Quiz', INTERVIEW: 'Entretiens',
      CORRECTION: 'Corrections', VOCABULARY: 'Vocabulaire', CULTURAL: 'Culture'
    };
    return labels[type] || type;
  }

  getActivityIcon(type: string): string {
    const icons: Record<string, string> = {
      LESSON: '📖', QUIZ: '📝', INTERVIEW: '🎤',
      CORRECTION: '✏️', VOCABULARY: '🔤', CULTURAL: '🏯'
    };
    return icons[type] || '📌';
  }

  getActivityLabel(type: string): string {
    const labels: Record<string, string> = {
      LESSON: 'Lecon completee', QUIZ: 'Quiz termine',
      INTERVIEW: 'Simulation entretien', CORRECTION: 'Correction IA',
      VOCABULARY: 'Vocabulaire revise', CULTURAL: 'Culture'
    };
    return labels[type] || type;
  }
}
