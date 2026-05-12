import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { NotificationService } from '../../core/services/notification.service';
import { NotificationDto } from '../../core/models';

@Component({
  selector: 'app-notifications',
  standalone: true,
  template: `
    <div class="notifications-page">
      <!-- Header -->
      <div class="page-header">
        <div class="header-left">
          <h1 class="page-title">Notifications</h1>
          @if (unreadCount() > 0) {
            <span class="unread-badge">{{ unreadCount() }}</span>
          }
        </div>
        <button class="btn-mark-all" (click)="markAllAsRead()" [disabled]="unreadCount() === 0">
          Tout marquer comme lu
        </button>
      </div>

      <!-- Filter Tabs -->
      <div class="filter-tabs">
        <button class="filter-tab" [class.active]="activeFilter() === 'all'" (click)="activeFilter.set('all')">
          Toutes
        </button>
        <button class="filter-tab" [class.active]="activeFilter() === 'unread'" (click)="activeFilter.set('unread')">
          Non lues
          @if (unreadCount() > 0) {
            <span class="tab-badge">{{ unreadCount() }}</span>
          }
        </button>
      </div>

      @if (loading()) {
        <div class="loading-container">
          <div class="spinner"></div>
          <p>Chargement des notifications...</p>
        </div>
      } @else {
        <!-- Notifications List -->
        @if (filteredNotifications().length > 0) {
          <div class="notifications-list">
            @for (notification of filteredNotifications(); track notification.id) {
              <div class="notification-item" [class.unread]="!notification.read" (click)="markAsRead(notification)">
                <div class="notification-icon" [class]="'notif-type-' + notification.type.toLowerCase()">
                  {{ getTypeIcon(notification.type) }}
                </div>
                <div class="notification-body">
                  <span class="notification-title">{{ notification.title }}</span>
                  <span class="notification-message">{{ notification.message }}</span>
                  <span class="notification-time">{{ getTimeAgo(notification.createdAt) }}</span>
                </div>
                @if (!notification.read) {
                  <div class="unread-indicator"></div>
                }
              </div>
            }
          </div>
        } @else {
          <div class="empty-state">
            <div class="empty-icon">🔔</div>
            <h3 class="empty-title">Aucune notification</h3>
            <p class="empty-text">
              {{ activeFilter() === 'unread' ? 'Toutes vos notifications ont ete lues.' : 'Vous n\\'avez pas encore de notifications.' }}
            </p>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .notifications-page { max-width: 800px; }

    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      margin-bottom: 20px;
    }
    .header-left { display: flex; align-items: center; gap: 12px; }
    .page-title { font-size: 24px; font-weight: 700; color: #1a1a2e; margin: 0; }
    .unread-badge {
      background: #e74c3c; color: white; font-size: 12px; font-weight: 700;
      padding: 2px 8px; border-radius: 10px;
    }

    .btn-mark-all {
      padding: 8px 16px; background: white; color: #e74c3c;
      border: 1px solid #e74c3c; border-radius: 8px; font-size: 13px;
      font-weight: 500; cursor: pointer; transition: all 0.2s;
    }
    .btn-mark-all:hover { background: #e74c3c; color: white; }
    .btn-mark-all:disabled { opacity: 0.5; cursor: not-allowed; }

    .filter-tabs {
      display: flex; gap: 8px; margin-bottom: 20px;
    }
    .filter-tab {
      padding: 8px 16px; background: white; color: #666;
      border: 1px solid #e0e0e0; border-radius: 8px; font-size: 13px;
      cursor: pointer; transition: all 0.2s;
      display: flex; align-items: center; gap: 6px;
    }
    .filter-tab.active { background: #1a1a2e; color: white; border-color: #1a1a2e; }
    .tab-badge {
      background: #e74c3c; color: white; font-size: 10px; font-weight: 700;
      padding: 1px 6px; border-radius: 8px;
    }

    .loading-container {
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; min-height: 200px; gap: 16px; color: #666;
    }
    .spinner {
      width: 40px; height: 40px; border: 4px solid #f0f0f0;
      border-top-color: #e74c3c; border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .notifications-list {
      display: flex; flex-direction: column; gap: 8px;
    }
    .notification-item {
      display: flex; align-items: flex-start; gap: 12px;
      background: white; border-radius: 12px; padding: 16px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
      cursor: pointer; transition: all 0.2s; position: relative;
    }
    .notification-item:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
    .notification-item.unread {
      border-left: 3px solid #e74c3c;
      background: #fffafa;
    }

    .notification-icon {
      width: 40px; height: 40px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 16px; flex-shrink: 0;
    }
    .notif-type-achievement { background: #fff3e0; }
    .notif-type-reminder { background: #e3f2fd; }
    .notif-type-system { background: #f0f0f0; }
    .notif-type-streak { background: #fde8e8; }
    .notif-type-progress { background: #e8f5e9; }
    .notif-type-recommendation { background: #f3e5f5; }

    .notification-body {
      flex: 1; display: flex; flex-direction: column; gap: 3px;
    }
    .notification-title { font-size: 14px; font-weight: 600; color: #1a1a2e; }
    .notification-message { font-size: 13px; color: #666; line-height: 1.4; }
    .notification-time { font-size: 11px; color: #aaa; }

    .unread-indicator {
      width: 8px; height: 8px; border-radius: 50%;
      background: #e74c3c; flex-shrink: 0; margin-top: 6px;
    }

    .empty-state {
      text-align: center; padding: 60px 20px;
      background: white; border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }
    .empty-icon { font-size: 48px; margin-bottom: 12px; }
    .empty-title { font-size: 18px; font-weight: 600; color: #1a1a2e; margin: 0 0 8px; }
    .empty-text { font-size: 14px; color: #888; margin: 0; }
  `]
})
export class NotificationsComponent implements OnInit {
  private notificationService = inject(NotificationService);

  loading = signal(true);
  notifications = signal<NotificationDto[]>([]);
  activeFilter = signal<'all' | 'unread'>('all');

  unreadCount = computed(() => this.notifications().filter(n => !n.read).length);

  filteredNotifications = computed(() => {
    const all = this.notifications();
    if (this.activeFilter() === 'unread') {
      return all.filter(n => !n.read);
    }
    return all;
  });

  ngOnInit() {
    this.loadNotifications();
  }

  private loadNotifications() {
    this.loading.set(true);
    this.notificationService.getNotifications().subscribe({
      next: (data) => {
        this.notifications.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  markAsRead(notification: NotificationDto) {
    if (notification.read) return;
    this.notificationService.markAsRead(notification.id).subscribe({
      next: () => {
        this.notifications.update(list =>
          list.map(n => n.id === notification.id ? { ...n, read: true } : n)
        );
      },
      error: () => {}
    });
  }

  markAllAsRead() {
    this.notificationService.markAllAsRead().subscribe({
      next: () => {
        this.notifications.update(list =>
          list.map(n => ({ ...n, read: true }))
        );
      },
      error: () => {}
    });
  }

  getTypeIcon(type: string): string {
    const icons: Record<string, string> = {
      ACHIEVEMENT: '🏆', REMINDER: '⏰', SYSTEM: '⚙️',
      STREAK: '🔥', PROGRESS: '📈', RECOMMENDATION: '💡'
    };
    return icons[type] || '🔔';
  }

  getTimeAgo(dateStr: string): string {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMinutes < 1) return "A l'instant";
    if (diffMinutes < 60) return `Il y a ${diffMinutes} min`;
    if (diffHours < 24) return `Il y a ${diffHours}h`;
    if (diffDays < 7) return `Il y a ${diffDays}j`;
    return date.toLocaleDateString('fr-FR');
  }
}
