import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InterviewService } from '../../core/services/interview.service';
import { InterviewSessionDto, InterviewQuestionDto, InterviewAnswerResultDto } from '../../core/models';

@Component({
  selector: 'app-interview',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="interview-page">
      <div class="page-header">
        <h1 class="page-title">Simulation d'entretien</h1>
        <p class="page-subtitle">Preparez vos entretiens techniques en japonais</p>
      </div>

      <!-- Start Form -->
      @if (!session()) {
        <div class="start-section">
          <div class="form-card">
            <h3 class="form-title">Nouvelle simulation</h3>
            <div class="form-group">
              <label class="form-label">Type d'entretien</label>
              <select class="form-select" [(ngModel)]="interviewType">
                <option value="TECHNICAL">Technique</option>
                <option value="BEHAVIORAL">Comportemental</option>
                <option value="SELF_INTRODUCTION">Presentation personnelle</option>
                <option value="PROJECT_DISCUSSION">Discussion de projet</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Difficulte</label>
              <select class="form-select" [(ngModel)]="difficulty">
                <option value="BEGINNER">Debutant (N5-N4)</option>
                <option value="INTERMEDIATE">Intermediaire (N3)</option>
                <option value="ADVANCED">Avance (N2-N1)</option>
              </select>
            </div>
            <button class="start-btn" (click)="startInterview()" [disabled]="starting()">
              @if (starting()) {
                <span class="btn-spinner"></span> Demarrage...
              } @else {
                Commencer l'entretien
              }
            </button>
          </div>

          <!-- History -->
          @if (history().length > 0) {
            <div class="history-section">
              <h3 class="section-title">Historique</h3>
              <div class="history-list">
                @for (item of history(); track item.id) {
                  <div class="history-item">
                    <div class="history-left">
                      <span class="history-type">{{ typeLabels[item.interviewType] || item.interviewType }}</span>
                      <span class="history-difficulty">{{ item.difficulty }}</span>
                    </div>
                    <div class="history-right">
                      @if (item.overallScore !== undefined && item.overallScore !== null) {
                        <span class="history-score" [class.good]="item.overallScore >= 70">{{ item.overallScore }}%</span>
                      }
                      <span class="history-status" [class]="'status-' + item.status.toLowerCase()">{{ item.status }}</span>
                    </div>
                  </div>
                }
              </div>
            </div>
          }
        </div>
      }

      <!-- Active Session -->
      @if (session() && !sessionComplete()) {
        <div class="session-container">
          <!-- Session Info -->
          <div class="session-header">
            <span class="session-type">{{ typeLabels[session()!.interviewType] || session()!.interviewType }}</span>
            <span class="session-progress">{{ session()!.answeredCount }} / {{ session()!.questionsCount }} questions</span>
          </div>

          <!-- Current Question -->
          @if (currentQuestion()) {
            <div class="question-card">
              <div class="question-meta">
                <span class="question-phase">{{ currentQuestion()!.phase }}</span>
                <span class="question-number">Q{{ currentQuestion()!.questionNumber }} / {{ currentQuestion()!.totalQuestions }}</span>
              </div>
              <p class="question-text">{{ currentQuestion()!.questionText }}</p>

              <!-- Answer Input -->
              <div class="answer-section">
                <textarea
                  class="answer-textarea"
                  [(ngModel)]="currentAnswer"
                  placeholder="Repondez en japonais..."
                  rows="5"
                ></textarea>
                <button class="submit-btn" (click)="submitAnswer()" [disabled]="submitting() || !currentAnswer.trim()">
                  @if (submitting()) {
                    <span class="btn-spinner"></span> Evaluation...
                  } @else {
                    Soumettre la reponse
                  }
                </button>
              </div>
            </div>
          }

          <!-- Last Feedback -->
          @if (lastFeedback()) {
            <div class="feedback-card">
              <h4 class="feedback-title">Evaluation</h4>
              <div class="scores-grid">
                <div class="score-item">
                  <span class="score-label">Technique</span>
                  <div class="score-bar"><div class="score-fill" [style.width.%]="lastFeedback()!.technicalScore"></div></div>
                  <span class="score-val">{{ lastFeedback()!.technicalScore }}%</span>
                </div>
                <div class="score-item">
                  <span class="score-label">Langue</span>
                  <div class="score-bar"><div class="score-fill lang" [style.width.%]="lastFeedback()!.languageScore"></div></div>
                  <span class="score-val">{{ lastFeedback()!.languageScore }}%</span>
                </div>
                <div class="score-item">
                  <span class="score-label">Culture</span>
                  <div class="score-bar"><div class="score-fill culture" [style.width.%]="lastFeedback()!.culturalScore"></div></div>
                  <span class="score-val">{{ lastFeedback()!.culturalScore }}%</span>
                </div>
                <div class="score-item">
                  <span class="score-label">Structure</span>
                  <div class="score-bar"><div class="score-fill structure" [style.width.%]="lastFeedback()!.structureScore"></div></div>
                  <span class="score-val">{{ lastFeedback()!.structureScore }}%</span>
                </div>
              </div>

              @if (lastFeedback()!.feedback.strengths.length > 0) {
                <div class="feedback-section">
                  <h5 class="feedback-sub-title">Points forts</h5>
                  <ul class="feedback-list positive">
                    @for (s of lastFeedback()!.feedback.strengths; track s) {
                      <li>{{ s }}</li>
                    }
                  </ul>
                </div>
              }
              @if (lastFeedback()!.feedback.improvements.length > 0) {
                <div class="feedback-section">
                  <h5 class="feedback-sub-title">Axes d'amelioration</h5>
                  <ul class="feedback-list negative">
                    @for (s of lastFeedback()!.feedback.improvements; track s) {
                      <li>{{ s }}</li>
                    }
                  </ul>
                </div>
              }

              <button class="next-btn" (click)="nextQuestion()">Question suivante</button>
            </div>
          }

          <!-- Complete Button -->
          <div class="complete-section">
            <button class="complete-btn" (click)="completeInterview()">
              Terminer l'entretien
            </button>
          </div>
        </div>
      }

      <!-- Session Complete -->
      @if (sessionComplete()) {
        <div class="complete-card">
          <div class="complete-header" [class.passed]="(session()!.overallScore ?? 0) >= 60">
            <h2 class="complete-title">Entretien termine</h2>
            @if (session()!.overallScore !== undefined && session()!.overallScore !== null) {
              <span class="final-score">{{ session()!.overallScore }}%</span>
            }
          </div>
          <div class="complete-body">
            <p class="complete-info">Type: {{ typeLabels[session()!.interviewType] || session()!.interviewType }}</p>
            <p class="complete-info">Questions repondues: {{ session()!.answeredCount }} / {{ session()!.questionsCount }}</p>
          </div>
          <div class="complete-footer">
            <button class="restart-btn" (click)="resetSession()">Nouvelle simulation</button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .interview-page { max-width: 800px; }

    .page-header { margin-bottom: 24px; }
    .page-title { font-size: 28px; font-weight: 700; color: #1a1a2e; margin: 0; }
    .page-subtitle { color: #666; margin-top: 4px; font-size: 14px; }

    .form-card {
      background: white; border-radius: 12px; padding: 28px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04); max-width: 450px;
    }
    .form-title { font-size: 18px; font-weight: 600; color: #1a1a2e; margin: 0 0 20px; }
    .form-group { margin-bottom: 16px; }
    .form-label { display: block; font-size: 13px; font-weight: 500; color: #555; margin-bottom: 6px; }
    .form-select {
      width: 100%; padding: 10px 12px; border: 1px solid #e0e0e0;
      border-radius: 8px; font-size: 14px; color: #333; background: white;
    }
    .form-select:focus { outline: none; border-color: #e74c3c; }

    .start-btn {
      width: 100%; padding: 12px; background: #e74c3c; color: white;
      border: none; border-radius: 8px; font-size: 14px; font-weight: 600;
      cursor: pointer; transition: background 0.2s;
      display: flex; align-items: center; justify-content: center; gap: 8px;
    }
    .start-btn:hover { background: #c0392b; }
    .start-btn:disabled { opacity: 0.7; cursor: not-allowed; }
    .btn-spinner {
      width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3);
      border-top-color: white; border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .section-title { font-size: 16px; font-weight: 600; color: #1a1a2e; margin: 32px 0 12px; }

    .history-list {
      background: white; border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04); overflow: hidden;
    }
    .history-item {
      display: flex; justify-content: space-between; align-items: center;
      padding: 14px 20px; border-bottom: 1px solid #f0f0f0;
    }
    .history-item:last-child { border-bottom: none; }
    .history-left { display: flex; flex-direction: column; gap: 2px; }
    .history-type { font-size: 14px; font-weight: 500; color: #333; }
    .history-difficulty { font-size: 11px; color: #888; text-transform: uppercase; }
    .history-right { display: flex; align-items: center; gap: 10px; }
    .history-score { font-size: 16px; font-weight: 700; color: #555; }
    .history-score.good { color: #27ae60; }
    .history-status {
      padding: 3px 8px; border-radius: 10px; font-size: 10px;
      font-weight: 600; text-transform: uppercase;
    }
    .status-completed { background: #e8f5e9; color: #27ae60; }
    .status-in_progress { background: #fff3e0; color: #e67e22; }

    /* Active Session */
    .session-container { display: flex; flex-direction: column; gap: 20px; }
    .session-header {
      display: flex; justify-content: space-between; align-items: center;
      background: white; border-radius: 12px; padding: 14px 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }
    .session-type { font-size: 14px; font-weight: 600; color: #e74c3c; }
    .session-progress { font-size: 13px; color: #666; }

    .question-card {
      background: white; border-radius: 12px; padding: 24px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }
    .question-meta { display: flex; justify-content: space-between; margin-bottom: 12px; }
    .question-phase { font-size: 11px; font-weight: 600; color: #e74c3c; text-transform: uppercase; }
    .question-number { font-size: 11px; color: #888; }
    .question-text { font-size: 16px; color: #1a1a2e; line-height: 1.6; margin: 0 0 20px; }

    .answer-textarea {
      width: 100%; padding: 14px; border: 1px solid #e0e0e0;
      border-radius: 8px; font-size: 15px; resize: vertical;
      font-family: inherit; line-height: 1.6; min-height: 120px;
    }
    .answer-textarea:focus { outline: none; border-color: #e74c3c; }
    .answer-textarea::placeholder { color: #aaa; }

    .submit-btn {
      margin-top: 12px; padding: 12px 24px; background: #e74c3c;
      color: white; border: none; border-radius: 8px;
      font-size: 14px; font-weight: 600; cursor: pointer;
      transition: background 0.2s;
      display: inline-flex; align-items: center; gap: 8px;
    }
    .submit-btn:hover { background: #c0392b; }
    .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }

    /* Feedback */
    .feedback-card {
      background: white; border-radius: 12px; padding: 24px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }
    .feedback-title { font-size: 16px; font-weight: 600; color: #1a1a2e; margin: 0 0 16px; }
    .scores-grid { display: flex; flex-direction: column; gap: 12px; margin-bottom: 20px; }
    .score-item { display: flex; align-items: center; gap: 10px; }
    .score-label { font-size: 12px; color: #666; width: 80px; flex-shrink: 0; }
    .score-bar { flex: 1; height: 8px; background: #f0f0f0; border-radius: 4px; overflow: hidden; }
    .score-fill { height: 100%; background: #e74c3c; border-radius: 4px; transition: width 0.5s ease; }
    .score-fill.lang { background: #3498db; }
    .score-fill.culture { background: #f39c12; }
    .score-fill.structure { background: #27ae60; }
    .score-val { font-size: 12px; font-weight: 600; color: #444; width: 36px; text-align: right; }

    .feedback-section { margin-bottom: 12px; }
    .feedback-sub-title { font-size: 13px; font-weight: 600; color: #444; margin: 0 0 6px; }
    .feedback-list { padding-left: 20px; margin: 0; }
    .feedback-list li { font-size: 13px; color: #555; padding: 2px 0; }
    .feedback-list.positive li::marker { color: #27ae60; }
    .feedback-list.negative li::marker { color: #e74c3c; }

    .next-btn {
      margin-top: 16px; padding: 10px 20px; background: #1a1a2e;
      color: white; border: none; border-radius: 8px;
      font-size: 13px; font-weight: 600; cursor: pointer;
      transition: background 0.2s;
    }
    .next-btn:hover { background: #2d2d4e; }

    .complete-section { text-align: right; }
    .complete-btn {
      padding: 10px 20px; background: transparent; color: #e74c3c;
      border: 1px solid #e74c3c; border-radius: 8px;
      font-size: 13px; font-weight: 600; cursor: pointer;
      transition: all 0.2s;
    }
    .complete-btn:hover { background: #e74c3c; color: white; }

    /* Complete Card */
    .complete-card {
      background: white; border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04); overflow: hidden;
    }
    .complete-header {
      padding: 28px; text-align: center; background: #f5f5f5;
    }
    .complete-header.passed { background: linear-gradient(135deg, #27ae60, #2ecc71); color: white; }
    .complete-title { font-size: 20px; font-weight: 700; margin: 0 0 8px; }
    .final-score { font-size: 36px; font-weight: 700; }
    .complete-body { padding: 24px; }
    .complete-info { font-size: 14px; color: #555; margin: 4px 0; }
    .complete-footer { padding: 20px 24px; border-top: 1px solid #f0f0f0; text-align: center; }
    .restart-btn {
      padding: 12px 28px; background: #e74c3c; color: white;
      border: none; border-radius: 8px; font-size: 14px;
      font-weight: 600; cursor: pointer; transition: background 0.2s;
    }
    .restart-btn:hover { background: #c0392b; }
  `],
})
export class InterviewComponent implements OnInit {
  private interviewService = inject(InterviewService);

  // State
  session = signal<InterviewSessionDto | null>(null);
  currentQuestion = signal<InterviewQuestionDto | null>(null);
  lastFeedback = signal<InterviewAnswerResultDto | null>(null);
  sessionComplete = signal(false);
  history = signal<InterviewSessionDto[]>([]);

  // UI state
  starting = signal(false);
  submitting = signal(false);

  // Form
  interviewType = 'TECHNICAL';
  difficulty = 'BEGINNER';
  currentAnswer = '';

  typeLabels: Record<string, string> = {
    TECHNICAL: 'Technique',
    BEHAVIORAL: 'Comportemental',
    SELF_INTRODUCTION: 'Presentation',
    PROJECT_DISCUSSION: 'Discussion projet',
  };

  ngOnInit() {
    this.loadHistory();
  }

  private loadHistory() {
    this.interviewService.getHistory().subscribe({
      next: (data) => this.history.set(data),
      error: () => this.history.set([]),
    });
  }

  startInterview() {
    this.starting.set(true);
    this.interviewService.startInterview({
      interviewType: this.interviewType,
      difficulty: this.difficulty,
    }).subscribe({
      next: (session) => {
        this.session.set(session);
        this.starting.set(false);
        this.fetchNextQuestion(session.id);
      },
      error: () => {
        this.starting.set(false);
      },
    });
  }

  private fetchNextQuestion(sessionId: string) {
    this.interviewService.getNextQuestion(sessionId).subscribe({
      next: (question) => {
        this.currentQuestion.set(question);
        this.lastFeedback.set(null);
        this.currentAnswer = '';
      },
      error: () => {
        // No more questions
        this.currentQuestion.set(null);
      },
    });
  }

  submitAnswer() {
    const session = this.session();
    const question = this.currentQuestion();
    if (!session || !question || !this.currentAnswer.trim()) return;

    this.submitting.set(true);
    this.interviewService.submitAnswer(session.id, {
      questionId: question.id,
      answer: this.currentAnswer,
    }).subscribe({
      next: (result) => {
        this.lastFeedback.set(result);
        this.submitting.set(false);
        // Update answered count
        this.session.set({
          ...session,
          answeredCount: session.answeredCount + 1,
        });
      },
      error: () => {
        this.submitting.set(false);
      },
    });
  }

  nextQuestion() {
    const session = this.session();
    if (!session) return;
    this.fetchNextQuestion(session.id);
  }

  completeInterview() {
    const session = this.session();
    if (!session) return;

    this.interviewService.completeInterview(session.id).subscribe({
      next: (result) => {
        this.session.set(result);
        this.sessionComplete.set(true);
      },
    });
  }

  resetSession() {
    this.session.set(null);
    this.currentQuestion.set(null);
    this.lastFeedback.set(null);
    this.sessionComplete.set(false);
    this.currentAnswer = '';
    this.loadHistory();
  }
}
