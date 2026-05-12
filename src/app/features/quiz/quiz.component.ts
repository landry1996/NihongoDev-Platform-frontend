import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QuizService } from '../../core/services/quiz.service';
import { QuizDto, QuizAttemptDto } from '../../core/models';

@Component({
  selector: 'app-quiz',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="quiz-page">
      <div class="page-header">
        <h1 class="page-title">Quiz</h1>
        <p class="page-subtitle">Testez vos connaissances en japonais technique</p>
      </div>

      <!-- Loading -->
      @if (loading()) {
        <div class="loading-container">
          <div class="spinner"></div>
          <p>Chargement des quiz...</p>
        </div>
      }

      <!-- Available Quizzes -->
      @if (!loading()) {
        <h2 class="section-title">Quiz disponibles</h2>

        @if (quizzes().length === 0) {
          <div class="empty-state">
            <p>Aucun quiz disponible pour le moment.</p>
          </div>
        } @else {
          <div class="quiz-grid">
            @for (quiz of quizzes(); track quiz.id) {
              <div class="quiz-card">
                <div class="quiz-card-body">
                  <h3 class="quiz-title">{{ quiz.title }}</h3>
                  <p class="quiz-description">{{ quiz.description }}</p>
                  <div class="quiz-meta">
                    <span class="question-count">
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="meta-icon">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                      </svg>
                      {{ quiz.questionCount }} questions
                    </span>
                  </div>
                </div>
                <div class="quiz-card-footer">
                  <a [routerLink]="['/quiz', quiz.id, 'play']" class="start-btn">Commencer</a>
                </div>
              </div>
            }
          </div>
        }

        <!-- History -->
        <h2 class="section-title history-title">Historique</h2>
        @if (history().length === 0) {
          <div class="empty-state small">
            <p>Aucune tentative pour le moment.</p>
          </div>
        } @else {
          <div class="history-list">
            @for (attempt of history(); track attempt.id) {
              <div class="history-item">
                <div class="history-info">
                  <span class="history-date">{{ formatDate(attempt.startedAt) }}</span>
                  <span class="history-mode">{{ attempt.mode }}</span>
                </div>
                <div class="history-score">
                  <span class="score-value" [class.good]="attempt.score >= 70" [class.bad]="attempt.score < 50">
                    {{ attempt.score }}%
                  </span>
                  <span class="history-status" [class]="'status-' + attempt.status.toLowerCase()">{{ attempt.status }}</span>
                </div>
              </div>
            }
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .quiz-page { max-width: 1200px; }

    .page-header { margin-bottom: 24px; }
    .page-title { font-size: 28px; font-weight: 700; color: #1a1a2e; margin: 0; }
    .page-subtitle { color: #666; margin-top: 4px; font-size: 14px; }

    .section-title { font-size: 18px; font-weight: 600; color: #1a1a2e; margin: 0 0 16px; }
    .history-title { margin-top: 40px; }

    .loading-container { text-align: center; padding: 60px 20px; color: #888; }
    .spinner {
      width: 36px; height: 36px; border: 3px solid #f0f0f0;
      border-top-color: #e74c3c; border-radius: 50%;
      animation: spin 0.8s linear infinite; margin: 0 auto 12px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .empty-state { text-align: center; padding: 40px 20px; color: #888; }
    .empty-state.small { padding: 20px; }

    .quiz-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
    }
    .quiz-card {
      background: white; border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
      display: flex; flex-direction: column;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .quiz-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(0,0,0,0.08);
    }
    .quiz-card-body { padding: 20px; flex: 1; }
    .quiz-title { font-size: 16px; font-weight: 600; color: #1a1a2e; margin: 0 0 8px; }
    .quiz-description { font-size: 13px; color: #666; line-height: 1.5; margin: 0 0 12px; }
    .quiz-meta { display: flex; align-items: center; gap: 12px; }
    .question-count {
      display: flex; align-items: center; gap: 4px;
      font-size: 12px; color: #888;
    }
    .meta-icon { width: 14px; height: 14px; }

    .quiz-card-footer {
      padding: 16px 20px; border-top: 1px solid #f0f0f0;
    }
    .start-btn {
      display: block; text-align: center; padding: 10px;
      background: #e74c3c; color: white; border-radius: 8px;
      text-decoration: none; font-size: 14px; font-weight: 600;
      transition: background 0.2s;
    }
    .start-btn:hover { background: #c0392b; }

    .history-list {
      background: white; border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04); overflow: hidden;
    }
    .history-item {
      display: flex; justify-content: space-between; align-items: center;
      padding: 14px 20px; border-bottom: 1px solid #f0f0f0;
    }
    .history-item:last-child { border-bottom: none; }
    .history-info { display: flex; flex-direction: column; gap: 2px; }
    .history-date { font-size: 13px; color: #444; }
    .history-mode { font-size: 11px; color: #888; text-transform: uppercase; }
    .history-score { display: flex; align-items: center; gap: 12px; }
    .score-value { font-size: 18px; font-weight: 700; color: #555; }
    .score-value.good { color: #27ae60; }
    .score-value.bad { color: #e74c3c; }
    .history-status {
      padding: 3px 8px; border-radius: 10px; font-size: 10px;
      font-weight: 600; text-transform: uppercase;
    }
    .status-completed { background: #e8f5e9; color: #27ae60; }
    .status-in_progress { background: #fff3e0; color: #e67e22; }
    .status-abandoned { background: #f5f5f5; color: #888; }

    @media (max-width: 768px) {
      .quiz-grid { grid-template-columns: 1fr; }
    }
  `],
})
export class QuizComponent implements OnInit {
  private quizService = inject(QuizService);

  quizzes = signal<QuizDto[]>([]);
  history = signal<QuizAttemptDto[]>([]);
  loading = signal(true);

  ngOnInit() {
    this.loadData();
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  private loadData() {
    this.loading.set(true);

    this.quizService.getPublishedQuizzes().subscribe({
      next: (data) => {
        this.quizzes.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.quizzes.set([]);
        this.loading.set(false);
      },
    });

    this.quizService.getHistory().subscribe({
      next: (data) => this.history.set(data),
      error: () => this.history.set([]),
    });
  }
}
