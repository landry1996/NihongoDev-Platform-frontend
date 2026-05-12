import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { QuizService } from '../../core/services/quiz.service';
import { QuizDto, QuizAttemptDto, AnswerResultDto, QuizResultDto } from '../../core/models';

@Component({
  selector: 'app-quiz-player',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="quiz-player-page">
      <!-- Back Link -->
      <a routerLink="/quiz" class="back-link">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="back-icon">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
        </svg>
        Retour aux quiz
      </a>

      <!-- Loading -->
      @if (loading()) {
        <div class="loading-container">
          <div class="spinner"></div>
          <p>Preparation du quiz...</p>
        </div>
      }

      <!-- Pre-start -->
      @if (!loading() && !attempt() && quiz() && !finalResult()) {
        <div class="start-card">
          <h2 class="start-title">{{ quiz()!.title }}</h2>
          <p class="start-desc">{{ quiz()!.description }}</p>
          <p class="start-meta">{{ quiz()!.questionCount }} questions</p>
          <button class="start-btn" (click)="startQuiz()">
            Commencer le quiz
          </button>
        </div>
      }

      <!-- Playing -->
      @if (attempt() && !finalResult()) {
        <div class="player-container">
          <!-- Progress Bar -->
          <div class="progress-section">
            <div class="progress-info">
              <span class="progress-text">Question {{ attempt()!.currentQuestionIndex + 1 }} / {{ quiz()!.questionCount }}</span>
              <span class="score-text">Score: {{ attempt()!.score }} | Serie: {{ attempt()!.streak }}</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" [style.width.%]="progressPercent()"></div>
            </div>
          </div>

          <!-- Question -->
          <div class="question-card" [class.correct-flash]="lastResult()?.correct" [class.incorrect-flash]="lastResult() && !lastResult()!.correct">
            <h3 class="question-text">Question {{ attempt()!.currentQuestionIndex + 1 }}</h3>

            <!-- Last Result Feedback -->
            @if (lastResult()) {
              <div class="result-feedback" [class.correct]="lastResult()!.correct" [class.incorrect]="!lastResult()!.correct">
                @if (lastResult()!.correct) {
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="feedback-icon">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  <span>Correct !</span>
                } @else {
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="feedback-icon">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                  <span>Incorrect — Reponse: {{ lastResult()!.correctAnswer }}</span>
                }
                @if (lastResult()!.explanation) {
                  <p class="feedback-explanation">{{ lastResult()!.explanation }}</p>
                }
              </div>
            }

            <!-- Answer Options -->
            <div class="options-grid">
              @for (option of answerOptions; track option) {
                <button class="option-btn" (click)="submitAnswer(option)" [disabled]="answering()">
                  {{ option }}
                </button>
              }
            </div>

            <!-- Complete Button -->
            @if (attempt()!.currentQuestionIndex >= quiz()!.questionCount - 1) {
              <button class="complete-btn" (click)="completeQuiz()">
                Terminer le quiz
              </button>
            }
          </div>
        </div>
      }

      <!-- Final Results -->
      @if (finalResult()) {
        <div class="results-card">
          <div class="results-header" [class.passed]="finalResult()!.passed" [class.failed]="!finalResult()!.passed">
            @if (finalResult()!.passed) {
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="result-icon">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <h2 class="result-title">Felicitations !</h2>
            } @else {
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="result-icon">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <h2 class="result-title">Quiz termine</h2>
            }
          </div>

          <div class="results-body">
            <div class="result-score-circle">
              <span class="big-score">{{ finalResult()!.percentage }}%</span>
            </div>

            <div class="results-stats">
              <div class="result-stat">
                <span class="stat-label">Bonnes reponses</span>
                <span class="stat-value">{{ finalResult()!.correctAnswers }} / {{ finalResult()!.totalQuestions }}</span>
              </div>
              <div class="result-stat">
                <span class="stat-label">Meilleure serie</span>
                <span class="stat-value">{{ finalResult()!.maxStreak }}</span>
              </div>
              <div class="result-stat">
                <span class="stat-label">Score total</span>
                <span class="stat-value">{{ finalResult()!.totalScore }}</span>
              </div>
            </div>
          </div>

          <div class="results-footer">
            <a routerLink="/quiz" class="back-btn">Retour aux quiz</a>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .quiz-player-page { max-width: 700px; margin: 0 auto; }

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

    /* Start Card */
    .start-card {
      background: white; border-radius: 12px; padding: 40px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04); text-align: center;
    }
    .start-title { font-size: 24px; font-weight: 700; color: #1a1a2e; margin: 0 0 8px; }
    .start-desc { font-size: 14px; color: #666; margin: 0 0 4px; }
    .start-meta { font-size: 13px; color: #888; margin: 0 0 24px; }
    .start-btn {
      padding: 14px 32px; background: #e74c3c; color: white;
      border: none; border-radius: 8px; font-size: 16px;
      font-weight: 600; cursor: pointer; transition: background 0.2s;
    }
    .start-btn:hover { background: #c0392b; }

    /* Progress */
    .progress-section { margin-bottom: 20px; }
    .progress-info { display: flex; justify-content: space-between; margin-bottom: 8px; }
    .progress-text { font-size: 13px; font-weight: 600; color: #1a1a2e; }
    .score-text { font-size: 13px; color: #666; }
    .progress-bar {
      height: 8px; background: #f0f0f0; border-radius: 4px; overflow: hidden;
    }
    .progress-fill {
      height: 100%; background: linear-gradient(90deg, #e74c3c, #c0392b);
      border-radius: 4px; transition: width 0.5s ease;
    }

    /* Question Card */
    .question-card {
      background: white; border-radius: 12px; padding: 28px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
      transition: border-color 0.3s;
      border: 2px solid transparent;
    }
    .question-card.correct-flash {
      animation: flashGreen 0.6s ease;
    }
    .question-card.incorrect-flash {
      animation: flashRed 0.6s ease;
    }
    @keyframes flashGreen {
      0%, 100% { border-color: transparent; }
      50% { border-color: #27ae60; }
    }
    @keyframes flashRed {
      0%, 100% { border-color: transparent; }
      50% { border-color: #e74c3c; }
    }

    .question-text { font-size: 18px; font-weight: 600; color: #1a1a2e; margin: 0 0 20px; }

    .result-feedback {
      display: flex; align-items: center; flex-wrap: wrap; gap: 8px;
      padding: 12px 16px; border-radius: 8px; margin-bottom: 20px;
      font-size: 14px; font-weight: 500;
    }
    .result-feedback.correct { background: #e8f5e9; color: #27ae60; }
    .result-feedback.incorrect { background: #fde8e8; color: #c0392b; }
    .feedback-icon { width: 20px; height: 20px; }
    .feedback-explanation { width: 100%; margin: 4px 0 0; font-size: 12px; font-weight: 400; opacity: 0.8; }

    .options-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .option-btn {
      padding: 14px 16px; background: #f9f9f9; border: 2px solid #e0e0e0;
      border-radius: 10px; font-size: 14px; color: #333;
      cursor: pointer; transition: all 0.2s; text-align: left;
    }
    .option-btn:hover:not(:disabled) {
      border-color: #e74c3c; background: #fff5f5;
    }
    .option-btn:disabled { opacity: 0.6; cursor: not-allowed; }

    .complete-btn {
      width: 100%; margin-top: 20px; padding: 14px;
      background: #27ae60; color: white; border: none;
      border-radius: 8px; font-size: 15px; font-weight: 600;
      cursor: pointer; transition: background 0.2s;
    }
    .complete-btn:hover { background: #219a52; }

    /* Results */
    .results-card {
      background: white; border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04); overflow: hidden;
    }
    .results-header {
      padding: 32px; text-align: center;
    }
    .results-header.passed { background: linear-gradient(135deg, #27ae60, #2ecc71); color: white; }
    .results-header.failed { background: linear-gradient(135deg, #e67e22, #f39c12); color: white; }
    .result-icon { width: 48px; height: 48px; margin-bottom: 8px; }
    .result-title { font-size: 22px; font-weight: 700; margin: 0; }

    .results-body { padding: 32px; text-align: center; }
    .result-score-circle {
      width: 100px; height: 100px; border-radius: 50%;
      border: 4px solid #e74c3c; display: flex;
      align-items: center; justify-content: center;
      margin: 0 auto 24px;
    }
    .big-score { font-size: 28px; font-weight: 700; color: #e74c3c; }

    .results-stats { display: flex; justify-content: center; gap: 32px; }
    .result-stat { display: flex; flex-direction: column; align-items: center; gap: 4px; }
    .result-stat .stat-label { font-size: 12px; color: #888; }
    .result-stat .stat-value { font-size: 18px; font-weight: 700; color: #1a1a2e; }

    .results-footer { padding: 20px 32px; border-top: 1px solid #f0f0f0; text-align: center; }
    .back-btn {
      display: inline-block; padding: 12px 28px; background: #e74c3c;
      color: white; border-radius: 8px; text-decoration: none;
      font-size: 14px; font-weight: 600; transition: background 0.2s;
    }
    .back-btn:hover { background: #c0392b; }

    @media (max-width: 768px) {
      .options-grid { grid-template-columns: 1fr; }
      .results-stats { flex-direction: column; gap: 16px; }
    }
  `],
})
export class QuizPlayerComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private quizService = inject(QuizService);

  quiz = signal<QuizDto | null>(null);
  attempt = signal<QuizAttemptDto | null>(null);
  lastResult = signal<AnswerResultDto | null>(null);
  finalResult = signal<QuizResultDto | null>(null);
  loading = signal(true);
  answering = signal(false);

  // Placeholder options - in real app these would come from backend question data
  answerOptions = ['A', 'B', 'C', 'D'];

  ngOnInit() {
    const quizId = this.route.snapshot.paramMap.get('quizId');
    if (quizId) {
      this.quizService.getQuiz(quizId).subscribe({
        next: (data) => {
          this.quiz.set(data);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
        },
      });
    }
  }

  progressPercent(): number {
    const a = this.attempt();
    const q = this.quiz();
    if (!a || !q || q.questionCount === 0) return 0;
    return ((a.currentQuestionIndex + 1) / q.questionCount) * 100;
  }

  startQuiz() {
    const quiz = this.quiz();
    if (!quiz) return;

    this.loading.set(true);
    this.quizService.startQuiz(quiz.id, { mode: 'CLASSIC' }).subscribe({
      next: (attempt) => {
        this.attempt.set(attempt);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  submitAnswer(answer: string) {
    const attempt = this.attempt();
    if (!attempt) return;

    this.answering.set(true);
    this.quizService.submitAnswer(attempt.id, {
      questionId: `q-${attempt.currentQuestionIndex}`,
      answer,
    }).subscribe({
      next: (result) => {
        this.lastResult.set(result);
        // Update attempt with new score/streak
        this.attempt.set({
          ...attempt,
          currentQuestionIndex: attempt.currentQuestionIndex + 1,
          score: result.score,
          streak: result.streak,
        });
        this.answering.set(false);
      },
      error: () => {
        this.answering.set(false);
      },
    });
  }

  completeQuiz() {
    const attempt = this.attempt();
    if (!attempt) return;

    this.loading.set(true);
    this.quizService.completeAttempt(attempt.id).subscribe({
      next: (result) => {
        this.finalResult.set(result);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }
}
