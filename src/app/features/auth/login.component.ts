import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="login-page">
      <div class="login-left">
        <div class="login-brand">
          <span class="brand-icon">🇯🇵</span>
          <h1>NihongoDev</h1>
          <p>Apprenez le japonais pour l'IT</p>
        </div>
      </div>
      <div class="login-right">
        <div class="login-form-container">
          <h2>Connexion</h2>
          <p class="login-subtitle">Continuez votre apprentissage</p>

          @if (error) {
            <div class="error-msg">{{ error }}</div>
          }

          <form (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label>Email</label>
              <input type="email" [(ngModel)]="email" name="email" placeholder="votre@email.com" required />
            </div>
            <div class="form-group">
              <label>Mot de passe</label>
              <input type="password" [(ngModel)]="password" name="password" placeholder="••••••••" required />
            </div>
            <button type="submit" class="btn-login" [disabled]="loading">
              {{ loading ? 'Connexion...' : 'Se connecter' }}
            </button>
          </form>

          <p class="register-link">
            Pas encore inscrit ? <a routerLink="/register">Creer un compte</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      display: flex; min-height: 100vh;
    }
    .login-left {
      flex: 1; background: var(--nihongo-dark);
      display: flex; align-items: center; justify-content: center;
      color: white;
    }
    .login-brand { text-align: center; }
    .brand-icon { font-size: 64px; }
    .login-brand h1 { font-size: 36px; color: #e74c3c; margin: 16px 0 8px; }
    .login-brand p { color: rgba(255,255,255,0.6); }

    .login-right {
      flex: 1; display: flex; align-items: center; justify-content: center;
      background: #f5f6fa;
    }
    .login-form-container { width: 100%; max-width: 380px; padding: 40px; }
    .login-form-container h2 { font-size: 24px; margin: 0 0 4px; color: #1a1a2e; }
    .login-subtitle { color: #888; margin: 0 0 24px; }

    .error-msg {
      background: #fde8e8; color: #c0392b; padding: 10px 14px;
      border-radius: 8px; font-size: 13px; margin-bottom: 16px;
    }

    .form-group { margin-bottom: 16px; }
    .form-group label { display: block; font-size: 13px; font-weight: 500; margin-bottom: 6px; color: #333; }
    .form-group input {
      width: 100%; padding: 10px 14px; border: 1px solid #ddd;
      border-radius: 8px; font-size: 14px; outline: none;
      transition: border-color 0.2s;
    }
    .form-group input:focus { border-color: #e74c3c; }

    .btn-login {
      width: 100%; padding: 12px; background: #e74c3c; color: white;
      border: none; border-radius: 8px; font-size: 15px; font-weight: 600;
      cursor: pointer; transition: background 0.2s;
    }
    .btn-login:hover { background: #c0392b; }
    .btn-login:disabled { opacity: 0.6; cursor: not-allowed; }

    .register-link { text-align: center; margin-top: 20px; font-size: 13px; color: #666; }
    .register-link a { color: #e74c3c; text-decoration: none; font-weight: 500; }
  `],
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  loading = false;
  error = '';

  onSubmit() {
    this.loading = true;
    this.error = '';
    this.authService.login(this.email, this.password).subscribe({
      next: (res) => {
        this.authService.handleAuthResponse(res);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.error = err.error?.message || 'Identifiants incorrects';
        this.loading = false;
      },
    });
  }
}
