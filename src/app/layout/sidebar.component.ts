import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar">
      <div class="sidebar-header">
        <div class="logo">
          <span class="logo-icon">🇯🇵</span>
          <div>
            <span class="logo-text">NihongoDev</span>
            <span class="logo-sub">PLATFORM</span>
          </div>
        </div>
      </div>

      <nav class="sidebar-nav">
        <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>
          <span>Tableau de bord</span>
        </a>
        <a routerLink="/lessons" routerLinkActive="active" class="nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
          <span>Lecons</span>
        </a>
        <a routerLink="/vocabulary" routerLinkActive="active" class="nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"/></svg>
          <span>Vocabulaire</span>
        </a>
        <a routerLink="/quiz" routerLinkActive="active" class="nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/></svg>
          <span>Quiz</span>
        </a>
        <a routerLink="/interview" routerLinkActive="active" class="nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
          <span>Simulation entretien</span>
        </a>
        <a routerLink="/correction" routerLinkActive="active" class="nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
          <span>Correction IA</span>
        </a>
        <a routerLink="/progress" routerLinkActive="active" class="nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
          <span>Progression</span>
        </a>
        <a routerLink="/cv" routerLinkActive="active" class="nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
          <span>Generateur de CV</span>
        </a>
      </nav>

      <div class="sidebar-footer">
        <div class="user-card">
          <div class="user-avatar">
            <img [src]="user()?.avatarUrl || 'https://ui-avatars.com/api/?name=' + (user()?.firstName || 'U')" alt="avatar" />
          </div>
          <div class="user-info">
            <span class="user-name">{{ user()?.firstName }} {{ user()?.lastName }}</span>
            <span class="user-xp">XP POINTS</span>
            <span class="user-xp-value">12 450</span>
          </div>
        </div>
      </div>

      <div class="sakura-decoration"></div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 260px;
      height: 100vh;
      background: var(--nihongo-dark);
      color: white;
      display: flex;
      flex-direction: column;
      position: fixed;
      left: 0;
      top: 0;
      z-index: 50;
      overflow-y: auto;
    }

    .sidebar-header {
      padding: 20px;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .logo-icon { font-size: 28px; }
    .logo-text { font-size: 18px; font-weight: 700; display: block; color: #e74c3c; }
    .logo-sub { font-size: 10px; letter-spacing: 3px; color: rgba(255,255,255,0.5); }

    .sidebar-nav {
      flex: 1;
      padding: 16px 12px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 14px;
      border-radius: 8px;
      color: rgba(255,255,255,0.7);
      text-decoration: none;
      font-size: 14px;
      transition: all 0.2s;
    }

    .nav-item:hover { background: rgba(255,255,255,0.08); color: white; }
    .nav-item.active { background: var(--nihongo-accent); color: white; }

    .nav-icon { width: 20px; height: 20px; flex-shrink: 0; }

    .sidebar-footer {
      padding: 16px;
      border-top: 1px solid rgba(255,255,255,0.1);
      background: linear-gradient(180deg, transparent, rgba(192,57,43,0.1));
    }

    .user-card {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .user-avatar img {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 2px solid var(--nihongo-accent);
    }

    .user-info { display: flex; flex-direction: column; }
    .user-name { font-size: 13px; font-weight: 600; }
    .user-xp { font-size: 10px; color: rgba(255,255,255,0.5); margin-top: 2px; }
    .user-xp-value { font-size: 14px; font-weight: 700; color: var(--nihongo-gold); }

    .sakura-decoration {
      height: 80px;
      background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="20" cy="80" r="3" fill="%23ffb7c5" opacity="0.4"/><circle cx="50" cy="70" r="2" fill="%23ffb7c5" opacity="0.3"/><circle cx="80" cy="85" r="2.5" fill="%23ffb7c5" opacity="0.5"/><circle cx="35" cy="90" r="1.5" fill="%23ffb7c5" opacity="0.3"/></svg>') no-repeat center;
    }
  `],
})
export class SidebarComponent {
  private authService = inject(AuthService);
  user = this.authService.user;
}
