import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { CvService } from '../../core/services/cv.service';
import { CvProfileDto, GeneratedPitchDto } from '../../core/models';

@Component({
  selector: 'app-cv',
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <div class="cv-page">
      <h1 class="page-title">Generateur de CV / Pitch</h1>

      @if (loading()) {
        <div class="loading-container">
          <div class="spinner"></div>
          <p>Chargement du profil...</p>
        </div>
      } @else {
        <div class="two-columns">
          <!-- Left: Profile Form -->
          <div class="form-column">
            <div class="form-card">
              <h2 class="card-title">Profil CV</h2>

              <div class="form-group">
                <label class="form-label">Nom complet</label>
                <input class="form-input" [(ngModel)]="form.fullName" placeholder="Votre nom complet" />
              </div>

              <div class="form-group">
                <label class="form-label">Poste actuel</label>
                <input class="form-input" [(ngModel)]="form.currentRole" placeholder="Ex: Developpeur Full Stack" />
              </div>

              <div class="form-group">
                <label class="form-label">Poste cible</label>
                <input class="form-input" [(ngModel)]="form.targetRole" placeholder="Ex: Senior Developer au Japon" />
              </div>

              <div class="form-group">
                <label class="form-label">Annees d'experience</label>
                <input class="form-input" type="number" [(ngModel)]="form.yearsOfExperience" />
              </div>

              <div class="form-group">
                <label class="form-label">Type d'entreprise cible</label>
                <select class="form-input" [(ngModel)]="form.targetCompanyType">
                  <option value="">Selectionner...</option>
                  <option value="STARTUP">Startup</option>
                  <option value="ENTERPRISE">Grande entreprise</option>
                  <option value="FOREIGN_IN_JAPAN">Entreprise etrangere au Japon</option>
                  <option value="JAPANESE_TRADITIONAL">Entreprise japonaise traditionnelle</option>
                  <option value="JAPANESE_IT">Entreprise IT japonaise</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Stack technique (separees par des virgules)</label>
                <input class="form-input" [ngModel]="techStackInput()" (ngModelChange)="onTechStackChange($event)" placeholder="Angular, Java, Spring Boot..." />
                <div class="tags-display">
                  @for (tag of form.techStack; track tag) {
                    <span class="tag">{{ tag }} <button class="tag-remove" (click)="removeTag('techStack', tag)">&times;</button></span>
                  }
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Certifications (separees par des virgules)</label>
                <input class="form-input" [ngModel]="certsInput()" (ngModelChange)="onCertsChange($event)" placeholder="AWS Certified, JLPT N2..." />
                <div class="tags-display">
                  @for (cert of form.certifications; track cert) {
                    <span class="tag">{{ cert }} <button class="tag-remove" (click)="removeTag('certifications', cert)">&times;</button></span>
                  }
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Projets notables (separes par des virgules)</label>
                <input class="form-input" [ngModel]="projectsInput()" (ngModelChange)="onProjectsChange($event)" placeholder="Platform SaaS, App mobile..." />
                <div class="tags-display">
                  @for (proj of form.notableProjects; track proj) {
                    <span class="tag">{{ proj }} <button class="tag-remove" (click)="removeTag('notableProjects', proj)">&times;</button></span>
                  }
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Motivation pour le Japon</label>
                <textarea class="form-input form-textarea" [(ngModel)]="form.motivationJapan" placeholder="Pourquoi souhaitez-vous travailler au Japon ?"></textarea>
              </div>

              <div class="form-group">
                <label class="form-label">Niveau japonais</label>
                <select class="form-input" [(ngModel)]="form.japaneseLevel">
                  <option value="">Selectionner...</option>
                  <option value="N5">JLPT N5</option>
                  <option value="N4">JLPT N4</option>
                  <option value="N3">JLPT N3</option>
                  <option value="N2">JLPT N2</option>
                  <option value="N1">JLPT N1</option>
                </select>
              </div>

              <button class="btn-save" (click)="saveProfile()">
                {{ profileExists() ? 'Mettre a jour' : 'Creer le profil' }}
              </button>
              @if (saveMessage()) {
                <p class="save-message">{{ saveMessage() }}</p>
              }
            </div>
          </div>

          <!-- Right: Generated Pitches -->
          <div class="pitch-column">
            <!-- Generation Controls -->
            <div class="generate-card">
              <h2 class="card-title">Generer un pitch</h2>

              <div class="generate-row">
                <button class="btn-generate" (click)="generateRules()" [disabled]="generating()">
                  Generer (regles)
                </button>
                <button class="btn-generate btn-ai" (click)="generateAI()" [disabled]="generating()">
                  Generer (IA)
                </button>
              </div>

              <div class="form-group">
                <label class="form-label">Type de pitch</label>
                <select class="form-input" [(ngModel)]="pitchType">
                  <option value="ENGLISH_PITCH">English Pitch</option>
                  <option value="JAPANESE_PITCH">Japanese Pitch</option>
                  <option value="INTERVIEW_PRESENTATION">Interview Presentation</option>
                  <option value="DEVELOPER_SUMMARY">Developer Summary</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Instructions supplementaires (optionnel)</label>
                <textarea class="form-input form-textarea-sm" [(ngModel)]="additionalInstructions" placeholder="Ex: Mettre l'accent sur le leadership..."></textarea>
              </div>

              @if (generating()) {
                <div class="generating-indicator">
                  <div class="spinner-sm"></div>
                  <span>Generation en cours...</span>
                </div>
              }
            </div>

            <!-- Current Generated Content -->
            @if (currentPitch()) {
              <div class="pitch-result-card">
                <div class="pitch-header">
                  <h3 class="pitch-type-label">{{ currentPitch()!.pitchType }}</h3>
                  <span class="pitch-date">{{ currentPitch()!.generatedAt | date:'dd/MM/yyyy HH:mm' }}</span>
                </div>
                <div class="pitch-content">{{ currentPitch()!.content }}</div>
                <div class="export-row">
                  <button class="btn-export" (click)="exportPitch('MARKDOWN')">Exporter Markdown</button>
                  <button class="btn-export" (click)="exportPitch('PLAIN_TEXT')">Exporter Texte</button>
                </div>
              </div>
            }

            <!-- History -->
            <div class="history-card">
              <h2 class="card-title">Historique des generations</h2>
              @if (pitches().length > 0) {
                <div class="history-list">
                  @for (pitch of pitches(); track pitch.id) {
                    <div class="history-item" (click)="selectPitch(pitch)">
                      <span class="history-type">{{ pitch.pitchType }}</span>
                      <span class="history-date">{{ pitch.generatedAt | date:'dd/MM/yyyy' }}</span>
                    </div>
                  }
                </div>
              } @else {
                <div class="empty-state">Aucune generation precedente</div>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .cv-page { max-width: 1300px; }

    .page-title {
      font-size: 24px; font-weight: 700; color: #1a1a2e; margin: 0 0 24px;
    }

    .loading-container {
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; min-height: 300px; gap: 16px; color: #666;
    }
    .spinner {
      width: 40px; height: 40px; border: 4px solid #f0f0f0;
      border-top-color: #e74c3c; border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    .spinner-sm {
      width: 20px; height: 20px; border: 3px solid #f0f0f0;
      border-top-color: #e74c3c; border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .two-columns {
      display: grid; grid-template-columns: 1fr 1fr; gap: 24px;
    }

    .form-card, .generate-card, .pitch-result-card, .history-card {
      background: white; border-radius: 12px; padding: 24px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04); margin-bottom: 16px;
    }

    .card-title {
      font-size: 16px; font-weight: 600; color: #1a1a2e; margin: 0 0 16px;
    }

    .form-group { margin-bottom: 14px; }
    .form-label { display: block; font-size: 12px; font-weight: 500; color: #666; margin-bottom: 4px; }
    .form-input {
      width: 100%; padding: 10px 12px; border: 1px solid #e0e0e0;
      border-radius: 8px; font-size: 14px; color: #1a1a2e;
      outline: none; transition: border-color 0.2s;
      box-sizing: border-box;
    }
    .form-input:focus { border-color: #e74c3c; }
    .form-textarea { min-height: 80px; resize: vertical; }
    .form-textarea-sm { min-height: 60px; resize: vertical; }

    .tags-display { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
    .tag {
      display: flex; align-items: center; gap: 4px;
      background: #fde8e8; color: #c0392b; font-size: 12px;
      padding: 3px 8px; border-radius: 12px;
    }
    .tag-remove {
      background: none; border: none; color: #c0392b;
      cursor: pointer; font-size: 14px; line-height: 1; padding: 0;
    }

    .btn-save {
      width: 100%; padding: 12px; background: #e74c3c; color: white;
      border: none; border-radius: 8px; font-size: 14px; font-weight: 600;
      cursor: pointer; transition: background 0.2s;
    }
    .btn-save:hover { background: #c0392b; }

    .save-message { font-size: 12px; color: #27ae60; margin-top: 8px; text-align: center; }

    .generate-row { display: flex; gap: 12px; margin-bottom: 16px; }
    .btn-generate {
      flex: 1; padding: 10px; background: #1a1a2e; color: white;
      border: none; border-radius: 8px; font-size: 13px; font-weight: 600;
      cursor: pointer; transition: background 0.2s;
    }
    .btn-generate:hover { background: #2c2c4a; }
    .btn-generate.btn-ai { background: #e74c3c; }
    .btn-generate.btn-ai:hover { background: #c0392b; }
    .btn-generate:disabled { opacity: 0.6; cursor: not-allowed; }

    .generating-indicator {
      display: flex; align-items: center; gap: 8px;
      color: #888; font-size: 13px; margin-top: 12px;
    }

    .pitch-result-card { border-left: 4px solid #e74c3c; }
    .pitch-header {
      display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;
    }
    .pitch-type-label { font-size: 14px; font-weight: 600; color: #1a1a2e; margin: 0; }
    .pitch-date { font-size: 11px; color: #888; }
    .pitch-content {
      font-size: 14px; line-height: 1.7; color: #333;
      white-space: pre-wrap; background: #f9f9f9;
      padding: 16px; border-radius: 8px; margin-bottom: 12px;
    }

    .export-row { display: flex; gap: 8px; }
    .btn-export {
      padding: 8px 16px; background: #f0f0f0; color: #1a1a2e;
      border: none; border-radius: 6px; font-size: 12px; font-weight: 500;
      cursor: pointer; transition: background 0.2s;
    }
    .btn-export:hover { background: #e0e0e0; }

    .history-list { display: flex; flex-direction: column; gap: 4px; }
    .history-item {
      display: flex; justify-content: space-between; align-items: center;
      padding: 10px 12px; border-radius: 8px; cursor: pointer;
      transition: background 0.2s;
    }
    .history-item:hover { background: #f9f9f9; }
    .history-type { font-size: 13px; font-weight: 500; color: #1a1a2e; }
    .history-date { font-size: 11px; color: #888; }

    .empty-state { text-align: center; color: #888; font-size: 14px; padding: 20px; }
  `]
})
export class CvComponent implements OnInit {
  private cvService = inject(CvService);

  loading = signal(true);
  profileExists = signal(false);
  generating = signal(false);
  currentPitch = signal<GeneratedPitchDto | null>(null);
  pitches = signal<GeneratedPitchDto[]>([]);
  saveMessage = signal('');
  techStackInput = signal('');
  certsInput = signal('');
  projectsInput = signal('');

  pitchType = 'ENGLISH_PITCH';
  additionalInstructions = '';

  form: Partial<CvProfileDto> & { techStack: string[]; certifications: string[]; notableProjects: string[] } = {
    fullName: '',
    currentRole: '',
    targetRole: '',
    yearsOfExperience: 0,
    targetCompanyType: '',
    techStack: [],
    certifications: [],
    notableProjects: [],
    motivationJapan: '',
    japaneseLevel: ''
  };

  ngOnInit() {
    this.loadProfile();
    this.loadPitches();
  }

  private loadProfile() {
    this.cvService.getProfile().subscribe({
      next: (profile) => {
        this.profileExists.set(true);
        this.form = { ...profile };
        this.techStackInput.set(profile.techStack?.join(', ') || '');
        this.certsInput.set(profile.certifications?.join(', ') || '');
        this.projectsInput.set(profile.notableProjects?.join(', ') || '');
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  private loadPitches() {
    this.cvService.getPitches().subscribe({
      next: (data) => this.pitches.set(data),
      error: () => {}
    });
  }

  onTechStackChange(value: string) {
    this.techStackInput.set(value);
    this.form.techStack = value.split(',').map(s => s.trim()).filter(s => s.length > 0);
  }

  onCertsChange(value: string) {
    this.certsInput.set(value);
    this.form.certifications = value.split(',').map(s => s.trim()).filter(s => s.length > 0);
  }

  onProjectsChange(value: string) {
    this.projectsInput.set(value);
    this.form.notableProjects = value.split(',').map(s => s.trim()).filter(s => s.length > 0);
  }

  removeTag(field: 'techStack' | 'certifications' | 'notableProjects', value: string) {
    this.form[field] = this.form[field].filter(t => t !== value);
    if (field === 'techStack') this.techStackInput.set(this.form.techStack.join(', '));
    if (field === 'certifications') this.certsInput.set(this.form.certifications.join(', '));
    if (field === 'notableProjects') this.projectsInput.set(this.form.notableProjects.join(', '));
  }

  saveProfile() {
    const obs = this.profileExists()
      ? this.cvService.updateProfile(this.form)
      : this.cvService.createProfile(this.form);

    obs.subscribe({
      next: () => {
        this.profileExists.set(true);
        this.saveMessage.set('Profil sauvegarde avec succes !');
        setTimeout(() => this.saveMessage.set(''), 3000);
      },
      error: () => this.saveMessage.set('Erreur lors de la sauvegarde.')
    });
  }

  generateRules() {
    this.generating.set(true);
    this.cvService.generatePitch({ pitchType: this.pitchType }).subscribe({
      next: (pitch) => {
        this.currentPitch.set(pitch);
        this.pitches.update(list => [pitch, ...list]);
        this.generating.set(false);
      },
      error: () => this.generating.set(false)
    });
  }

  generateAI() {
    this.generating.set(true);
    this.cvService.generatePitchWithLlm({
      pitchType: this.pitchType,
      targetCompanyType: this.form.targetCompanyType || undefined,
      additionalInstructions: this.additionalInstructions || undefined
    }).subscribe({
      next: (pitch) => {
        this.currentPitch.set(pitch);
        this.pitches.update(list => [pitch, ...list]);
        this.generating.set(false);
      },
      error: () => this.generating.set(false)
    });
  }

  selectPitch(pitch: GeneratedPitchDto) {
    this.currentPitch.set(pitch);
  }

  exportPitch(format: 'MARKDOWN' | 'PLAIN_TEXT') {
    const pitch = this.currentPitch();
    if (!pitch) return;
    this.cvService.exportPitch(pitch.id, format).subscribe({
      next: (content) => {
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pitch-${pitch.pitchType.toLowerCase()}.${format === 'MARKDOWN' ? 'md' : 'txt'}`;
        a.click();
        URL.revokeObjectURL(url);
      },
      error: () => {}
    });
  }
}
