import { Component, inject, OnInit, signal } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  template: `
    <div class="dashboard-grid">
      <!-- Main Content -->
      <div class="dashboard-main">
        <!-- Header Greeting -->
        <div class="greeting-section">
          <h1 class="greeting-jp">おはようございます、{{ userName() }}！</h1>
          <p class="greeting-sub">頑張りましょう！ La perseverance est la cle du succes.</p>
        </div>

        <!-- Stats Cards -->
        <div class="stats-row">
          <div class="stat-card">
            <div class="stat-icon lessons-icon">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
            </div>
            <div class="stat-info">
              <span class="stat-value">128</span>
              <span class="stat-label">Lecons</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon vocab-icon">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10"/></svg>
            </div>
            <div class="stat-info">
              <span class="stat-value">1 250</span>
              <span class="stat-label">Vocabulaire</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon score-icon">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
            </div>
            <div class="stat-info">
              <span class="stat-value">87%</span>
              <span class="stat-label">Score global</span>
            </div>
          </div>
        </div>

        <!-- Learning Modules -->
        <h2 class="section-title">Continuer votre apprentissage</h2>
        <div class="modules-row">
          <div class="module-card hiragana">
            <span class="module-char">あ</span>
            <span class="module-name">Hiragana</span>
          </div>
          <div class="module-card katakana">
            <span class="module-char">カ</span>
            <span class="module-name">Katakana</span>
          </div>
          <div class="module-card kanji">
            <span class="module-char">日</span>
            <span class="module-name">Kanji N5</span>
          </div>
          <div class="module-card vocab-it">
            <span class="module-char">IT</span>
            <span class="module-name">Vocabulaire IT</span>
          </div>
          <div class="module-card extension">
            <span class="module-char">+</span>
            <span class="module-name">Extension Tech</span>
          </div>
        </div>

        <!-- Banner Image -->
        <div class="japan-banner">
          <img src="https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&q=80" alt="Japan" />
        </div>

        <!-- Bottom Section -->
        <div class="bottom-grid">
          <div class="bottom-card">
            <h3 class="bottom-title">Activite recente</h3>
            <ul class="activity-list">
              <li class="activity-item">
                <span class="activity-dot green"></span>
                <span>Quiz Vocabulaire completé — 92%</span>
              </li>
              <li class="activity-item">
                <span class="activity-dot blue"></span>
                <span>Lecon Kanji N4 terminee</span>
              </li>
              <li class="activity-item">
                <span class="activity-dot gold"></span>
                <span>Simulation d'entretien — 78%</span>
              </li>
            </ul>
          </div>
          <div class="bottom-card">
            <h3 class="bottom-title">Recommande pour vous</h3>
            <ul class="activity-list">
              <li class="activity-item">
                <span class="activity-dot red"></span>
                <span>Quiz — Kanji N5 revision</span>
              </li>
              <li class="activity-item">
                <span class="activity-dot blue"></span>
                <span>Lecon — Self Introduction</span>
              </li>
              <li class="activity-item">
                <span class="activity-dot green"></span>
                <span>Lecon — Politesse au quotidien</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Right Panel -->
      <div class="dashboard-right">
        <!-- Progress Circle -->
        <div class="progress-card">
          <h3 class="right-title">Ma progression</h3>
          <div class="progress-circle-container">
            <svg class="progress-circle" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" stroke="#e0e0e0" stroke-width="10"/>
              <circle cx="60" cy="60" r="52" fill="none" stroke="#e74c3c" stroke-width="10"
                stroke-dasharray="326.7" stroke-dashoffset="42.5" stroke-linecap="round"
                transform="rotate(-90 60 60)"/>
            </svg>
            <div class="progress-value">
              <span class="progress-percent">87%</span>
            </div>
          </div>
          <div class="progress-legend">
            <span class="legend-item"><span class="dot red"></span>Grammaire</span>
            <span class="legend-item"><span class="dot gold"></span>Vocabulaire</span>
            <span class="legend-item"><span class="dot green"></span>Kanji</span>
            <span class="legend-item"><span class="dot blue"></span>Culture</span>
          </div>
        </div>

        <!-- Calendar -->
        <div class="calendar-card">
          <h3 class="right-title">Calendrier d'apprentissage</h3>
          <div class="calendar-header">
            <span>Mai 2025</span>
          </div>
          <div class="calendar-grid">
            @for (day of calendarDays; track day) {
              <div class="calendar-day" [class.active]="day.active" [class.today]="day.today">
                {{ day.num }}
              </div>
            }
          </div>
        </div>

        <!-- Streak -->
        <div class="streak-card">
          <div class="streak-info">
            <span class="streak-label">Serie actuelle</span>
            <span class="streak-value">15 <small>jours</small></span>
          </div>
          <div class="streak-fire">🔥</div>
        </div>

        <!-- A voir -->
        <div class="todo-card">
          <h3 class="right-title">A voir</h3>
          <ul class="todo-list">
            <li>Reviser les particules</li>
            <li>Quiz Kanji N3</li>
            <li>Entretien simulation</li>
          </ul>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-grid {
      display: grid;
      grid-template-columns: 1fr 300px;
      gap: 24px;
      max-width: 1400px;
    }

    .greeting-section { margin-bottom: 20px; }
    .greeting-jp { font-size: 24px; font-weight: 700; color: #1a1a2e; margin: 0; }
    .greeting-sub { color: #666; margin-top: 4px; font-size: 14px; }

    .stats-row { display: flex; gap: 16px; margin-bottom: 24px; }
    .stat-card {
      flex: 1;
      background: white;
      border-radius: 12px;
      padding: 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }
    .stat-icon {
      width: 44px; height: 44px; border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
    }
    .stat-icon svg { width: 22px; height: 22px; }
    .lessons-icon { background: #fde8e8; color: #e74c3c; }
    .vocab-icon { background: #e8f5e9; color: #27ae60; }
    .score-icon { background: #e3f2fd; color: #3498db; }
    .stat-info { display: flex; flex-direction: column; }
    .stat-value { font-size: 22px; font-weight: 700; color: #1a1a2e; }
    .stat-label { font-size: 12px; color: #888; }

    .section-title { font-size: 16px; font-weight: 600; margin-bottom: 12px; color: #1a1a2e; }

    .modules-row { display: flex; gap: 12px; margin-bottom: 24px; overflow-x: auto; }
    .module-card {
      min-width: 100px; padding: 20px 16px;
      border-radius: 12px; text-align: center;
      display: flex; flex-direction: column; align-items: center; gap: 8px;
      cursor: pointer; transition: transform 0.2s;
    }
    .module-card:hover { transform: translateY(-2px); }
    .module-char { font-size: 28px; font-weight: 700; }
    .module-name { font-size: 11px; font-weight: 500; }
    .hiragana { background: #fde8e8; color: #c0392b; }
    .katakana { background: #e8f5e9; color: #27ae60; }
    .kanji { background: #fff3e0; color: #e67e22; }
    .vocab-it { background: #e3f2fd; color: #2980b9; }
    .extension { background: #f3e5f5; color: #8e44ad; }

    .japan-banner {
      border-radius: 12px; overflow: hidden; margin-bottom: 24px;
      height: 160px;
    }
    .japan-banner img { width: 100%; height: 100%; object-fit: cover; }

    .bottom-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .bottom-card {
      background: white; border-radius: 12px; padding: 16px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }
    .bottom-title { font-size: 14px; font-weight: 600; margin: 0 0 12px; color: #1a1a2e; }
    .activity-list { list-style: none; padding: 0; margin: 0; }
    .activity-item {
      display: flex; align-items: center; gap: 8px;
      padding: 8px 0; font-size: 13px; color: #444;
      border-bottom: 1px solid #f0f0f0;
    }
    .activity-item:last-child { border-bottom: none; }
    .activity-dot {
      width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0;
    }
    .activity-dot.green { background: #27ae60; }
    .activity-dot.blue { background: #3498db; }
    .activity-dot.gold { background: #f39c12; }
    .activity-dot.red { background: #e74c3c; }

    /* Right Panel */
    .dashboard-right { display: flex; flex-direction: column; gap: 16px; }

    .progress-card, .calendar-card, .streak-card, .todo-card {
      background: white; border-radius: 12px; padding: 16px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }

    .right-title { font-size: 14px; font-weight: 600; margin: 0 0 12px; color: #1a1a2e; }

    .progress-circle-container { position: relative; width: 120px; height: 120px; margin: 0 auto; }
    .progress-circle { width: 100%; height: 100%; }
    .progress-value {
      position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
      text-align: center;
    }
    .progress-percent { font-size: 24px; font-weight: 700; color: #e74c3c; }

    .progress-legend {
      display: grid; grid-template-columns: 1fr 1fr;
      gap: 6px; margin-top: 12px;
    }
    .legend-item { font-size: 11px; color: #666; display: flex; align-items: center; gap: 4px; }
    .dot { width: 8px; height: 8px; border-radius: 50%; }
    .dot.red { background: #e74c3c; }
    .dot.gold { background: #f39c12; }
    .dot.green { background: #27ae60; }
    .dot.blue { background: #3498db; }

    .calendar-header { font-size: 13px; font-weight: 500; margin-bottom: 8px; color: #666; }
    .calendar-grid {
      display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px;
    }
    .calendar-day {
      width: 28px; height: 28px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 11px; color: #666; cursor: pointer;
    }
    .calendar-day.active { background: #fde8e8; color: #e74c3c; font-weight: 600; }
    .calendar-day.today { background: #e74c3c; color: white; font-weight: 700; }

    .streak-card {
      display: flex; align-items: center; justify-content: space-between;
      background: linear-gradient(135deg, #c0392b, #e74c3c);
      color: white;
    }
    .streak-label { font-size: 12px; opacity: 0.9; }
    .streak-value { font-size: 28px; font-weight: 700; }
    .streak-value small { font-size: 14px; font-weight: 400; }
    .streak-fire { font-size: 36px; }

    .todo-list { list-style: none; padding: 0; margin: 0; }
    .todo-list li {
      padding: 8px 0; font-size: 13px; color: #444;
      border-bottom: 1px solid #f0f0f0;
    }
    .todo-list li:last-child { border-bottom: none; }
  `],
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private http = inject(HttpClient);

  userName = signal('Kouassi');
  calendarDays: { num: number; active: boolean; today: boolean }[] = [];

  ngOnInit() {
    const user = this.authService.user();
    if (user) {
      this.userName.set(user.firstName);
    }
    this.generateCalendar();
  }

  private generateCalendar() {
    const activeDays = [1, 2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15];
    for (let i = 1; i <= 31; i++) {
      this.calendarDays.push({
        num: i,
        active: activeDays.includes(i),
        today: i === 12,
      });
    }
  }
}
