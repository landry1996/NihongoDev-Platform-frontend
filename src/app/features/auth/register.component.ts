import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="register-page">
      <div class="register-left">
        <div class="register-brand">
          <span class="brand-icon">🇯🇵</span>
          <h1>NihongoDev</h1>
          <p>Apprenez le japonais pour l'IT</p>
          <div class="features">
            <div class="feature-item">
              <span class="feature-icon">📚</span>
              <span>Vocabulaire IT specialise</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">🎯</span>
              <span>Quiz adaptatifs multi-modes</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">💼</span>
              <span>Simulation d'entretiens</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">🤖</span>
              <span>Correction IA intelligente</span>
            </div>
          </div>
        </div>
      </div>
      <div class="register-right">
        <div class="register-form-container">
          <h2>Creer un compte</h2>
          <p class="register-subtitle">Rejoignez la communaute NihongoDev</p>

          @if (error) {
            <div class="error-msg">{{ error }}</div>
          }
          @if (success) {
            <div class="success-msg">{{ success }}</div>
          }

          <form (ngSubmit)="onSubmit()">
            <div class="form-row">
              <div class="form-group">
                <label>Prenom</label>
                <input type="text" [(ngModel)]="firstName" name="firstName" placeholder="Prenom" required />
              </div>
              <div class="form-group">
                <label>Nom</label>
                <input type="text" [(ngModel)]="lastName" name="lastName" placeholder="Nom" required />
              </div>
            </div>

            <div class="form-group">
              <label>Email</label>
              <input type="email" [(ngModel)]="email" name="email" placeholder="votre@email.com" required />
            </div>

            <div class="form-group">
              <label>Mot de passe</label>
              <input type="password" [(ngModel)]="password" name="password" placeholder="Minimum 8 caracteres" required />
            </div>

            <div class="form-group">
              <label>Niveau de japonais</label>
              <select [(ngModel)]="japaneseLevel" name="japaneseLevel">
                <option value="BEGINNER">Debutant (N5)</option>
                <option value="INTERMEDIATE">Intermediaire (N4-N3)</option>
                <option value="ADVANCED">Avance (N2-N1)</option>
              </select>
            </div>

            <div class="form-group">
              <label>Objectif</label>
              <select [(ngModel)]="objective" name="objective">
                <option value="Travailler au Japon">Travailler au Japon</option>
                <option value="Freelance au Japon">Freelance au Japon</option>
                <option value="Apprendre le japonais IT">Apprendre le japonais IT</option>
                <option value="Preparer le JLPT">Preparer le JLPT</option>
                <option value="Curiosite">Curiosite</option>
              </select>
            </div>

            <button type="submit" class="btn-register" [disabled]="loading">
              {{ loading ? 'Creation...' : 'Creer mon compte' }}
            </button>
          </form>

          <p class="login-link">
            Deja inscrit ? <a routerLink="/login">Se connecter</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .register-page {
      display: flex; min-height: 100vh;
    }
    .register-left {
      flex: 1; background: var(--nihongo-dark);
      display: flex; align-items: center; justify-content: center;
      color: white; padding: 40px;
    }
    .register-brand { text-align: center; }
    .brand-icon { font-size: 64px; }
    .register-brand h1 { font-size: 36px; color: #e74c3c; margin: 16px 0 8px; }
    .register-brand p { color: rgba(255,255,255,0.6); margin-bottom: 32px; }

    .features { text-align: left; max-width: 280px; margin: 0 auto; }
    .feature-item {
      display: flex; align-items: center; gap: 12px;
      padding: 10px 0; color: rgba(255,255,255,0.8); font-size: 14px;
    }
    .feature-icon { font-size: 20px; }

    .register-right {
      flex: 1; display: flex; align-items: center; justify-content: center;
      background: #f5f6fa; overflow-y: auto;
    }
    .register-form-container { width: 100%; max-width: 440px; padding: 40px; }
    .register-form-container h2 { font-size: 24px; margin: 0 0 4px; color: #1a1a2e; }
    .register-subtitle { color: #888; margin: 0 0 24px; }

    .error-msg {
      background: #fde8e8; color: #c0392b; padding: 10px 14px;
      border-radius: 8px; font-size: 13px; margin-bottom: 16px;
    }
    .success-msg {
      background: #e8f5e9; color: #27ae60; padding: 10px 14px;
      border-radius: 8px; font-size: 13px; margin-bottom: 16px;
    }

    .form-row { display: flex; gap: 12px; }
    .form-row .form-group { flex: 1; }

    .form-group { margin-bottom: 14px; }
    .form-group label { display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px; color: #333; }
    .form-group input, .form-group select {
      width: 100%; padding: 10px 14px; border: 1px solid #ddd;
      border-radius: 8px; font-size: 14px; outline: none;
      transition: border-color 0.2s; background: white;
    }
    .form-group input:focus, .form-group select:focus { border-color: #e74c3c; }

    .btn-register {
      width: 100%; padding: 12px; background: #e74c3c; color: white;
      border: none; border-radius: 8px; font-size: 15px; font-weight: 600;
      cursor: pointer; transition: background 0.2s; margin-top: 8px;
    }
    .btn-register:hover { background: #c0392b; }
    .btn-register:disabled { opacity: 0.6; cursor: not-allowed; }

    .login-link { text-align: center; margin-top: 20px; font-size: 13px; color: #666; }
    .login-link a { color: #e74c3c; text-decoration: none; font-weight: 500; }
  `],
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  firstName = '';
  lastName = '';
  email = '';
  password = '';
  japaneseLevel = 'BEGINNER';
  objective = 'Travailler au Japon';
  loading = false;
  error = '';
  success = '';

  onSubmit() {
    if (this.password.length < 8) {
      this.error = 'Le mot de passe doit contenir au moins 8 caracteres';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    this.authService.register({
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.email,
      password: this.password,
      role: 'LEARNER',
      japaneseLevel: this.japaneseLevel,
      objective: this.objective,
    }).subscribe({
      next: (res) => {
        this.authService.handleAuthResponse(res);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.error = err.error?.message || 'Erreur lors de la creation du compte';
        this.loading = false;
      },
    });
  }
}
