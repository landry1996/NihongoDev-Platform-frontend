import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CorrectionService } from '../../core/services/correction.service';
import { CorrectionSessionDto, AnnotationDto } from '../../core/models';

@Component({
  selector: 'app-correction',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="correction-page">
      <div class="page-header">
        <h1 class="page-title">Correction de texte</h1>
        <p class="page-subtitle">Soumettez vos textes japonais pour une correction detaillee</p>
      </div>

      <!-- Input Form -->
      <div class="input-card">
        <div class="form-row">
          <div class="form-group flex-grow">
            <label class="form-label">Votre texte en japonais</label>
            <textarea
              class="text-input"
              [(ngModel)]="inputText"
              placeholder="Entrez votre texte en japonais ici..."
              rows="6"
            ></textarea>
          </div>
          <div class="form-group context-group">
            <label class="form-label">Contexte</label>
            <select class="form-select" [(ngModel)]="selectedContext">
              @for (ctx of contexts; track ctx.value) {
                <option [value]="ctx.value">{{ ctx.label }}</option>
              }
            </select>
          </div>
        </div>
        <button class="submit-btn" (click)="submitCorrection()" [disabled]="submitting() || !inputText.trim()">
          @if (submitting()) {
            <span class="btn-spinner"></span> Analyse en cours...
          } @else {
            Soumettre pour correction
          }
        </button>
      </div>

      <!-- Results -->
      @if (currentSession()) {
        <div class="results-section">
          <!-- Score Gauges -->
          <div class="scores-card">
            <h3 class="card-title">Scores</h3>
            <div class="scores-grid">
              <div class="score-gauge">
                <div class="gauge-circle" [style.--score]="currentSession()!.score.grammar">
                  <span class="gauge-value">{{ currentSession()!.score.grammar }}</span>
                </div>
                <span class="gauge-label">Grammaire</span>
              </div>
              <div class="score-gauge">
                <div class="gauge-circle" [style.--score]="currentSession()!.score.vocabulary">
                  <span class="gauge-value">{{ currentSession()!.score.vocabulary }}</span>
                </div>
                <span class="gauge-label">Vocabulaire</span>
              </div>
              <div class="score-gauge">
                <div class="gauge-circle" [style.--score]="currentSession()!.score.politeness">
                  <span class="gauge-value">{{ currentSession()!.score.politeness }}</span>
                </div>
                <span class="gauge-label">Politesse</span>
              </div>
              <div class="score-gauge">
                <div class="gauge-circle" [style.--score]="currentSession()!.score.clarity">
                  <span class="gauge-value">{{ currentSession()!.score.clarity }}</span>
                </div>
                <span class="gauge-label">Clarte</span>
              </div>
              <div class="score-gauge">
                <div class="gauge-circle" [style.--score]="currentSession()!.score.naturalness">
                  <span class="gauge-value">{{ currentSession()!.score.naturalness }}</span>
                </div>
                <span class="gauge-label">Naturel</span>
              </div>
              <div class="score-gauge">
                <div class="gauge-circle" [style.--score]="currentSession()!.score.professional">
                  <span class="gauge-value">{{ currentSession()!.score.professional }}</span>
                </div>
                <span class="gauge-label">Professionnel</span>
              </div>
            </div>
            <div class="overall-score">
              <span class="overall-label">Score global</span>
              <span class="overall-value" [class.good]="currentSession()!.score.overall >= 70" [class.mid]="currentSession()!.score.overall >= 50 && currentSession()!.score.overall < 70" [class.bad]="currentSession()!.score.overall < 50">
                {{ currentSession()!.score.overall }}%
              </span>
            </div>
          </div>

          <!-- Corrected Text -->
          <div class="corrected-card">
            <h3 class="card-title">Texte corrige</h3>
            <div class="corrected-text">{{ currentSession()!.correctedText }}</div>
          </div>

          <!-- Annotations -->
          @if (currentSession()!.annotations.length > 0) {
            <div class="annotations-card">
              <h3 class="card-title">Annotations ({{ currentSession()!.annotations.length }})</h3>
              <div class="annotations-list">
                @for (ann of currentSession()!.annotations; track $index) {
                  <div class="annotation-item" [class]="'severity-' + ann.severity.toLowerCase()">
                    <div class="annotation-header">
                      <span class="annotation-category">{{ ann.category }}</span>
                      <span class="annotation-severity" [class]="'sev-' + ann.severity.toLowerCase()">{{ ann.severity }}</span>
                    </div>
                    <div class="annotation-body">
                      <div class="annotation-original">
                        <span class="ann-label">Original:</span>
                        <span class="ann-text original-text">{{ ann.original }}</span>
                      </div>
                      <div class="annotation-suggestion">
                        <span class="ann-label">Suggestion:</span>
                        <span class="ann-text suggestion-text">{{ ann.suggestion }}</span>
                      </div>
                    </div>
                    <p class="annotation-explanation">{{ ann.explanation }}</p>
                  </div>
                }
              </div>
            </div>
          }
        </div>
      }

      <!-- History & Weakness Report -->
      <div class="bottom-section">
        <!-- History -->
        @if (correctionHistory().length > 0) {
          <div class="history-card">
            <h3 class="card-title">Historique des corrections</h3>
            <div class="history-list">
              @for (item of correctionHistory(); track item.id) {
                <div class="history-item" (click)="viewSession(item)">
                  <div class="history-text">{{ truncateText(item.originalText) }}</div>
                  <div class="history-meta">
                    <span class="history-context">{{ item.context }}</span>
                    <span class="history-score-badge" [class.good]="item.score.overall >= 70">{{ item.score.overall }}%</span>
                  </div>
                </div>
              }
            </div>
          </div>
        }

        <!-- Weakness Report -->
        @if (weaknessReport()) {
          <div class="weakness-card">
            <h3 class="card-title">Rapport de faiblesses</h3>
            <div class="weakness-content">
              <pre class="weakness-data">{{ formatJson(weaknessReport()) }}</pre>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .correction-page { max-width: 1000px; }

    .page-header { margin-bottom: 24px; }
    .page-title { font-size: 28px; font-weight: 700; color: #1a1a2e; margin: 0; }
    .page-subtitle { color: #666; margin-top: 4px; font-size: 14px; }

    .input-card {
      background: white; border-radius: 12px; padding: 24px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04); margin-bottom: 24px;
    }
    .form-row { display: flex; gap: 16px; margin-bottom: 16px; }
    .flex-grow { flex: 1; }
    .context-group { width: 200px; flex-shrink: 0; }
    .form-group { display: flex; flex-direction: column; }
    .form-label { font-size: 13px; font-weight: 500; color: #555; margin-bottom: 6px; }
    .text-input {
      width: 100%; padding: 14px; border: 1px solid #e0e0e0;
      border-radius: 8px; font-size: 15px; font-family: inherit;
      resize: vertical; line-height: 1.6; min-height: 140px;
    }
    .text-input:focus { outline: none; border-color: #e74c3c; }
    .text-input::placeholder { color: #aaa; }
    .form-select {
      padding: 10px 12px; border: 1px solid #e0e0e0;
      border-radius: 8px; font-size: 14px; color: #333; background: white;
    }
    .form-select:focus { outline: none; border-color: #e74c3c; }

    .submit-btn {
      padding: 12px 28px; background: #e74c3c; color: white;
      border: none; border-radius: 8px; font-size: 14px; font-weight: 600;
      cursor: pointer; transition: background 0.2s;
      display: inline-flex; align-items: center; gap: 8px;
    }
    .submit-btn:hover { background: #c0392b; }
    .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-spinner {
      width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3);
      border-top-color: white; border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* Results */
    .results-section { display: flex; flex-direction: column; gap: 20px; margin-bottom: 32px; }

    .card-title { font-size: 16px; font-weight: 600; color: #1a1a2e; margin: 0 0 16px; }

    .scores-card {
      background: white; border-radius: 12px; padding: 24px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }
    .scores-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
      gap: 20px; margin-bottom: 20px;
    }
    .score-gauge { text-align: center; }
    .gauge-circle {
      width: 64px; height: 64px; border-radius: 50%;
      border: 4px solid #f0f0f0; display: flex;
      align-items: center; justify-content: center;
      margin: 0 auto 6px; position: relative;
      background: conic-gradient(#e74c3c calc(var(--score) * 1%), #f0f0f0 0);
    }
    .gauge-value {
      font-size: 16px; font-weight: 700; color: #1a1a2e;
      background: white; width: 48px; height: 48px;
      border-radius: 50%; display: flex; align-items: center;
      justify-content: center;
    }
    .gauge-label { font-size: 11px; color: #666; }

    .overall-score {
      display: flex; align-items: center; justify-content: space-between;
      padding-top: 16px; border-top: 1px solid #f0f0f0;
    }
    .overall-label { font-size: 14px; font-weight: 500; color: #555; }
    .overall-value { font-size: 28px; font-weight: 700; }
    .overall-value.good { color: #27ae60; }
    .overall-value.mid { color: #f39c12; }
    .overall-value.bad { color: #e74c3c; }

    .corrected-card {
      background: white; border-radius: 12px; padding: 24px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }
    .corrected-text {
      font-size: 15px; line-height: 1.8; color: #333;
      padding: 16px; background: #f9f9f9; border-radius: 8px;
      border-left: 3px solid #27ae60;
    }

    .annotations-card {
      background: white; border-radius: 12px; padding: 24px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }
    .annotations-list { display: flex; flex-direction: column; gap: 12px; }
    .annotation-item {
      padding: 14px; border-radius: 8px; border-left: 4px solid #e0e0e0;
      background: #fafafa;
    }
    .annotation-item.severity-error { border-left-color: #e74c3c; background: #fff8f8; }
    .annotation-item.severity-warning { border-left-color: #f39c12; background: #fffdf5; }
    .annotation-item.severity-info { border-left-color: #3498db; background: #f8fbff; }
    .annotation-item.severity-suggestion { border-left-color: #27ae60; background: #f8fff8; }

    .annotation-header { display: flex; justify-content: space-between; margin-bottom: 8px; }
    .annotation-category { font-size: 12px; font-weight: 600; color: #555; text-transform: uppercase; }
    .annotation-severity { font-size: 10px; font-weight: 600; padding: 2px 6px; border-radius: 8px; }
    .sev-error { background: #fde8e8; color: #c0392b; }
    .sev-warning { background: #fff3e0; color: #e65100; }
    .sev-info { background: #e3f2fd; color: #1565c0; }
    .sev-suggestion { background: #e8f5e9; color: #2e7d32; }

    .annotation-body { margin-bottom: 8px; }
    .annotation-original, .annotation-suggestion { display: flex; align-items: baseline; gap: 6px; margin-bottom: 4px; }
    .ann-label { font-size: 11px; color: #888; flex-shrink: 0; }
    .ann-text { font-size: 14px; }
    .original-text { color: #c0392b; text-decoration: line-through; }
    .suggestion-text { color: #27ae60; font-weight: 500; }
    .annotation-explanation { font-size: 12px; color: #666; margin: 0; line-height: 1.5; }

    /* Bottom Section */
    .bottom-section { display: flex; flex-direction: column; gap: 20px; }

    .history-card, .weakness-card {
      background: white; border-radius: 12px; padding: 24px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }
    .history-list { display: flex; flex-direction: column; }
    .history-item {
      padding: 12px 0; border-bottom: 1px solid #f0f0f0;
      cursor: pointer; transition: background 0.2s;
    }
    .history-item:hover { background: #f9f9f9; margin: 0 -12px; padding: 12px; border-radius: 6px; }
    .history-item:last-child { border-bottom: none; }
    .history-text { font-size: 14px; color: #333; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .history-meta { display: flex; align-items: center; gap: 8px; }
    .history-context { font-size: 11px; color: #888; text-transform: uppercase; }
    .history-score-badge {
      font-size: 11px; font-weight: 600; padding: 2px 6px;
      border-radius: 8px; background: #f5f5f5; color: #555;
    }
    .history-score-badge.good { background: #e8f5e9; color: #27ae60; }

    .weakness-content { padding: 12px; background: #f9f9f9; border-radius: 8px; }
    .weakness-data { font-size: 12px; color: #555; white-space: pre-wrap; margin: 0; font-family: monospace; }

    @media (max-width: 768px) {
      .form-row { flex-direction: column; }
      .context-group { width: 100%; }
      .scores-grid { grid-template-columns: repeat(3, 1fr); }
    }
  `],
})
export class CorrectionComponent implements OnInit {
  private correctionService = inject(CorrectionService);

  // State
  currentSession = signal<CorrectionSessionDto | null>(null);
  correctionHistory = signal<CorrectionSessionDto[]>([]);
  weaknessReport = signal<any>(null);
  submitting = signal(false);

  // Form
  inputText = '';
  selectedContext = 'EMAIL_TO_CLIENT';

  contexts = [
    { value: 'EMAIL_TO_CLIENT', label: 'Email client' },
    { value: 'STANDUP_REPORT', label: 'Standup report' },
    { value: 'CODE_REVIEW', label: 'Code review' },
    { value: 'INTERVIEW', label: 'Entretien' },
    { value: 'SLACK', label: 'Message Slack' },
    { value: 'COMMIT', label: 'Message de commit' },
  ];

  ngOnInit() {
    this.loadHistory();
    this.loadWeaknessReport();
  }

  private loadHistory() {
    this.correctionService.getHistory().subscribe({
      next: (data) => this.correctionHistory.set(data),
      error: () => this.correctionHistory.set([]),
    });
  }

  private loadWeaknessReport() {
    this.correctionService.getWeaknessReport().subscribe({
      next: (data) => this.weaknessReport.set(data),
      error: () => this.weaknessReport.set(null),
    });
  }

  truncateText(text: string, length = 80): string {
    if (!text) return '';
    return text.length > length ? text.substring(0, length) + '...' : text;
  }

  formatJson(obj: any): string {
    return obj ? JSON.stringify(obj, null, 2) : '';
  }

  submitCorrection() {
    if (!this.inputText.trim()) return;

    this.submitting.set(true);
    this.correctionService.submitCorrection({
      text: this.inputText,
      context: this.selectedContext,
    }).subscribe({
      next: (session) => {
        this.currentSession.set(session);
        this.submitting.set(false);
        this.loadHistory(); // refresh history
      },
      error: () => {
        this.submitting.set(false);
      },
    });
  }

  viewSession(session: CorrectionSessionDto) {
    this.currentSession.set(session);
  }
}
