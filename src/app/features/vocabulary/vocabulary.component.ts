import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { VocabularyService } from '../../core/services/vocabulary.service';
import { VocabularyDto, VocabularyMasteryDto, QuizDto } from '../../core/models';

@Component({
  selector: 'app-vocabulary',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="vocabulary-page">
      <div class="page-header">
        <h1 class="page-title">Vocabulaire</h1>
        <p class="page-subtitle">Vocabulaire technique japonais pour les developpeurs</p>
      </div>

      <!-- Tabs -->
      <div class="tabs">
        <button class="tab" [class.active]="activeTab() === 'all'" (click)="switchTab('all')">Tout</button>
        <button class="tab" [class.active]="activeTab() === 'review'" (click)="switchTab('review')">A reviser</button>
        <button class="tab" [class.active]="activeTab() === 'quiz'" (click)="switchTab('quiz')">Quiz</button>
      </div>

      <!-- All Tab -->
      @if (activeTab() === 'all') {
        <div class="filter-bar">
          <span class="filter-label">Categorie</span>
          <div class="filter-buttons">
            <button class="filter-btn" [class.active]="selectedCategory() === ''" (click)="filterByCategory('')">Tout</button>
            @for (cat of categories; track cat) {
              <button class="filter-btn" [class.active]="selectedCategory() === cat" (click)="filterByCategory(cat)">
                {{ categoryLabels[cat] }}
              </button>
            }
          </div>
        </div>

        @if (loading()) {
          <div class="loading-container">
            <div class="spinner"></div>
            <p>Chargement...</p>
          </div>
        }

        @if (!loading() && vocabulary().length === 0) {
          <div class="empty-state">
            <p>Aucun vocabulaire trouve.</p>
          </div>
        }

        @if (!loading() && vocabulary().length > 0) {
          <div class="vocab-grid">
            @for (word of vocabulary(); track word.id) {
              <div class="vocab-card">
                <div class="vocab-word">{{ word.word }}</div>
                <div class="vocab-reading">{{ word.reading }}</div>
                <div class="vocab-meaning">{{ word.meaningFr }}</div>
                @if (word.exampleSentence) {
                  <div class="vocab-example">{{ word.exampleSentence }}</div>
                }
                <div class="vocab-footer">
                  <span class="category-badge" [class]="'cat-' + word.category.toLowerCase()">{{ categoryLabels[word.category] || word.category }}</span>
                  <span class="level-tag">{{ word.level }}</span>
                </div>
              </div>
            }
          </div>
        }
      }

      <!-- Review Tab -->
      @if (activeTab() === 'review') {
        @if (loading()) {
          <div class="loading-container">
            <div class="spinner"></div>
            <p>Chargement des revisions...</p>
          </div>
        }

        @if (!loading() && dueReviews().length === 0) {
          <div class="empty-state">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" class="empty-icon">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <p>Aucun mot a reviser pour le moment. Bravo !</p>
          </div>
        }

        @if (!loading() && dueReviews().length > 0) {
          <div class="review-section">
            <p class="review-count">{{ dueReviews().length }} mot(s) a reviser</p>
            <div class="review-card">
              <div class="review-word">{{ currentReview()?.word }}</div>
              <div class="review-reading">{{ currentReview()?.reading }}</div>

              @if (showAnswer()) {
                <div class="review-answer">
                  <div class="review-meaning">{{ currentReview()?.meaningFr }}</div>
                  <div class="quality-buttons">
                    <p class="quality-label">Comment etait votre reponse ?</p>
                    <div class="quality-row">
                      @for (q of [1, 2, 3, 4, 5]; track q) {
                        <button class="quality-btn" [class]="'q-' + q" (click)="submitReview(q)">
                          {{ qualityLabels[q] }}
                        </button>
                      }
                    </div>
                  </div>
                </div>
              } @else {
                <button class="show-btn" (click)="showAnswer.set(true)">Voir la reponse</button>
              }
            </div>
          </div>
        }
      }

      <!-- Quiz Tab -->
      @if (activeTab() === 'quiz') {
        @if (!generatedQuiz()) {
          <div class="quiz-form-card">
            <h3 class="form-title">Generer un quiz</h3>
            <div class="form-group">
              <label class="form-label">Type</label>
              <select class="form-select" [(ngModel)]="quizType">
                <option value="MEANING">Sens</option>
                <option value="READING">Lecture</option>
                <option value="WRITING">Ecriture</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Nombre de questions</label>
              <select class="form-select" [(ngModel)]="quizCount">
                <option [value]="5">5</option>
                <option [value]="10">10</option>
                <option [value]="15">15</option>
                <option [value]="20">20</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Niveau</label>
              <select class="form-select" [(ngModel)]="quizLevel">
                <option value="N5">N5</option>
                <option value="N4">N4</option>
                <option value="N3">N3</option>
                <option value="N2">N2</option>
                <option value="N1">N1</option>
              </select>
            </div>
            <button class="generate-btn" (click)="generateQuiz()" [disabled]="generating()">
              @if (generating()) {
                <span class="btn-spinner"></span> Generation...
              } @else {
                Generer le quiz
              }
            </button>
          </div>
        } @else {
          <div class="quiz-result-card">
            <h3 class="form-title">Quiz genere !</h3>
            <p class="quiz-info">{{ generatedQuiz()!.title }}</p>
            <p class="quiz-info-sub">{{ generatedQuiz()!.questionCount }} questions</p>
            <a class="start-quiz-btn" [attr.href]="'/quiz/' + generatedQuiz()!.id">Commencer le quiz</a>
            <button class="reset-btn" (click)="generatedQuiz.set(null)">Generer un autre quiz</button>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .vocabulary-page { max-width: 1200px; }

    .page-header { margin-bottom: 24px; }
    .page-title { font-size: 28px; font-weight: 700; color: #1a1a2e; margin: 0; }
    .page-subtitle { color: #666; margin-top: 4px; font-size: 14px; }

    .tabs {
      display: flex; gap: 4px; margin-bottom: 24px;
      background: white; border-radius: 12px; padding: 4px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04); width: fit-content;
    }
    .tab {
      padding: 10px 20px; border-radius: 8px; border: none;
      background: transparent; font-size: 14px; font-weight: 500;
      color: #666; cursor: pointer; transition: all 0.2s;
    }
    .tab.active { background: #e74c3c; color: white; }
    .tab:hover:not(.active) { background: #f5f5f5; }

    .filter-bar {
      background: white; border-radius: 12px; padding: 16px 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04); margin-bottom: 20px;
    }
    .filter-label { font-size: 12px; font-weight: 600; color: #888; text-transform: uppercase; margin-bottom: 8px; display: block; }
    .filter-buttons { display: flex; flex-wrap: wrap; gap: 6px; }
    .filter-btn {
      padding: 5px 12px; border-radius: 16px; border: 1px solid #e0e0e0;
      background: white; font-size: 12px; color: #555; cursor: pointer;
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

    .vocab-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 16px;
    }
    .vocab-card {
      background: white; border-radius: 12px; padding: 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .vocab-card:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 16px rgba(0,0,0,0.08);
    }
    .vocab-word { font-size: 24px; font-weight: 700; color: #1a1a2e; margin-bottom: 4px; }
    .vocab-reading { font-size: 14px; color: #e74c3c; margin-bottom: 8px; }
    .vocab-meaning { font-size: 14px; color: #444; margin-bottom: 8px; }
    .vocab-example { font-size: 12px; color: #888; font-style: italic; margin-bottom: 12px; padding: 8px; background: #f9f9f9; border-radius: 6px; }
    .vocab-footer { display: flex; justify-content: space-between; align-items: center; }
    .category-badge {
      padding: 3px 8px; border-radius: 10px; font-size: 10px;
      font-weight: 600; text-transform: uppercase;
    }
    .cat-programming { background: #e3f2fd; color: #1565c0; }
    .cat-database { background: #fff3e0; color: #e65100; }
    .cat-network { background: #e8f5e9; color: #2e7d32; }
    .cat-security { background: #fce4ec; color: #c62828; }
    .cat-agile { background: #f3e5f5; color: #6a1b9a; }
    .cat-devops { background: #e0f2f1; color: #00695c; }
    .cat-cloud { background: #e8eaf6; color: #283593; }
    .cat-general { background: #f5f5f5; color: #555; }
    .level-tag { font-size: 11px; color: #888; font-weight: 500; }

    /* Review */
    .review-section { max-width: 500px; margin: 0 auto; }
    .review-count { font-size: 14px; color: #666; margin-bottom: 16px; }
    .review-card {
      background: white; border-radius: 12px; padding: 32px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04); text-align: center;
    }
    .review-word { font-size: 36px; font-weight: 700; color: #1a1a2e; margin-bottom: 8px; }
    .review-reading { font-size: 18px; color: #e74c3c; margin-bottom: 24px; }
    .review-meaning { font-size: 18px; color: #333; margin-bottom: 20px; padding: 16px; background: #f9f9f9; border-radius: 8px; }
    .show-btn {
      padding: 12px 28px; background: #e74c3c; color: white;
      border: none; border-radius: 8px; font-size: 14px;
      font-weight: 600; cursor: pointer; transition: background 0.2s;
    }
    .show-btn:hover { background: #c0392b; }
    .quality-label { font-size: 13px; color: #666; margin-bottom: 12px; }
    .quality-row { display: flex; gap: 8px; justify-content: center; }
    .quality-btn {
      padding: 8px 14px; border-radius: 8px; border: none;
      font-size: 12px; font-weight: 600; cursor: pointer; transition: transform 0.2s;
    }
    .quality-btn:hover { transform: scale(1.05); }
    .q-1 { background: #ffcdd2; color: #c62828; }
    .q-2 { background: #ffe0b2; color: #e65100; }
    .q-3 { background: #fff9c4; color: #f57f17; }
    .q-4 { background: #c8e6c9; color: #2e7d32; }
    .q-5 { background: #bbdefb; color: #1565c0; }

    /* Quiz Form */
    .quiz-form-card, .quiz-result-card {
      background: white; border-radius: 12px; padding: 28px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04); max-width: 450px;
    }
    .form-title { font-size: 18px; font-weight: 600; color: #1a1a2e; margin: 0 0 20px; }
    .form-group { margin-bottom: 16px; }
    .form-label { display: block; font-size: 13px; font-weight: 500; color: #555; margin-bottom: 6px; }
    .form-select {
      width: 100%; padding: 10px 12px; border: 1px solid #e0e0e0;
      border-radius: 8px; font-size: 14px; color: #333;
      background: white; cursor: pointer;
    }
    .form-select:focus { outline: none; border-color: #e74c3c; }
    .generate-btn {
      width: 100%; padding: 12px; background: #e74c3c; color: white;
      border: none; border-radius: 8px; font-size: 14px;
      font-weight: 600; cursor: pointer; transition: background 0.2s;
      display: flex; align-items: center; justify-content: center; gap: 8px;
    }
    .generate-btn:hover { background: #c0392b; }
    .generate-btn:disabled { opacity: 0.7; cursor: not-allowed; }
    .btn-spinner {
      width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3);
      border-top-color: white; border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    .quiz-info { font-size: 16px; color: #333; margin: 0 0 4px; }
    .quiz-info-sub { font-size: 13px; color: #888; margin: 0 0 20px; }
    .start-quiz-btn {
      display: block; text-align: center; padding: 12px;
      background: #e74c3c; color: white; border-radius: 8px;
      text-decoration: none; font-size: 14px; font-weight: 600;
      margin-bottom: 12px; transition: background 0.2s;
    }
    .start-quiz-btn:hover { background: #c0392b; }
    .reset-btn {
      width: 100%; padding: 10px; background: transparent;
      border: 1px solid #e0e0e0; border-radius: 8px;
      font-size: 13px; color: #666; cursor: pointer; transition: border-color 0.2s;
    }
    .reset-btn:hover { border-color: #e74c3c; color: #e74c3c; }

    @media (max-width: 768px) {
      .vocab-grid { grid-template-columns: 1fr; }
      .quality-row { flex-wrap: wrap; }
    }
  `],
})
export class VocabularyComponent implements OnInit {
  private vocabularyService = inject(VocabularyService);

  activeTab = signal<'all' | 'review' | 'quiz'>('all');
  loading = signal(true);

  // All tab
  vocabulary = signal<VocabularyDto[]>([]);
  selectedCategory = signal('');

  // Review tab
  dueReviews = signal<VocabularyDto[]>([]);
  currentReviewIndex = signal(0);
  showAnswer = signal(false);

  // Quiz tab
  quizType = 'MEANING';
  quizCount = 10;
  quizLevel = 'N5';
  generating = signal(false);
  generatedQuiz = signal<QuizDto | null>(null);

  categories = ['PROGRAMMING', 'DATABASE', 'NETWORK', 'SECURITY', 'AGILE', 'DEVOPS', 'CLOUD', 'GENERAL'];

  categoryLabels: Record<string, string> = {
    PROGRAMMING: 'Programmation',
    DATABASE: 'Base de donnees',
    NETWORK: 'Reseau',
    SECURITY: 'Securite',
    AGILE: 'Agile',
    DEVOPS: 'DevOps',
    CLOUD: 'Cloud',
    GENERAL: 'General',
  };

  qualityLabels: Record<number, string> = {
    1: 'Oublie',
    2: 'Difficile',
    3: 'Moyen',
    4: 'Bien',
    5: 'Facile',
  };

  ngOnInit() {
    this.fetchVocabulary();
  }

  currentReview() {
    const reviews = this.dueReviews();
    const idx = this.currentReviewIndex();
    return reviews.length > idx ? reviews[idx] : null;
  }

  switchTab(tab: 'all' | 'review' | 'quiz') {
    this.activeTab.set(tab);
    if (tab === 'all') this.fetchVocabulary();
    if (tab === 'review') this.fetchDueReviews();
  }

  filterByCategory(category: string) {
    this.selectedCategory.set(category);
    this.fetchVocabulary();
  }

  private fetchVocabulary() {
    this.loading.set(true);
    const params: { category?: string } = {};
    if (this.selectedCategory()) params.category = this.selectedCategory();

    this.vocabularyService.getVocabulary(params).subscribe({
      next: (data) => {
        this.vocabulary.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.vocabulary.set([]);
        this.loading.set(false);
      },
    });
  }

  private fetchDueReviews() {
    this.loading.set(true);
    this.currentReviewIndex.set(0);
    this.showAnswer.set(false);

    this.vocabularyService.getDueReviews().subscribe({
      next: (data) => {
        this.dueReviews.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.dueReviews.set([]);
        this.loading.set(false);
      },
    });
  }

  submitReview(quality: number) {
    const current = this.currentReview();
    if (!current) return;

    this.vocabularyService.submitReview({ vocabularyId: current.id, quality }).subscribe({
      next: () => {
        this.showAnswer.set(false);
        const nextIdx = this.currentReviewIndex() + 1;
        if (nextIdx < this.dueReviews().length) {
          this.currentReviewIndex.set(nextIdx);
        } else {
          this.dueReviews.set([]);
        }
      },
    });
  }

  generateQuiz() {
    this.generating.set(true);
    this.vocabularyService.generateQuiz({
      quizType: this.quizType,
      count: this.quizCount,
      level: this.quizLevel,
    }).subscribe({
      next: (quiz) => {
        this.generatedQuiz.set(quiz);
        this.generating.set(false);
      },
      error: () => {
        this.generating.set(false);
      },
    });
  }
}
