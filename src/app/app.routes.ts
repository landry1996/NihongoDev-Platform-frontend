import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./features/auth/register.component').then(m => m.RegisterComponent) },
  {
    path: '',
    loadComponent: () => import('./layout/layout.component').then(m => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'lessons', loadComponent: () => import('./features/lessons/lessons.component').then(m => m.LessonsComponent) },
      { path: 'lessons/:id', loadComponent: () => import('./features/lessons/lesson-detail.component').then(m => m.LessonDetailComponent) },
      { path: 'vocabulary', loadComponent: () => import('./features/vocabulary/vocabulary.component').then(m => m.VocabularyComponent) },
      { path: 'quiz', loadComponent: () => import('./features/quiz/quiz.component').then(m => m.QuizComponent) },
      { path: 'quiz/:quizId/play', loadComponent: () => import('./features/quiz/quiz-player.component').then(m => m.QuizPlayerComponent) },
      { path: 'interview', loadComponent: () => import('./features/interview/interview.component').then(m => m.InterviewComponent) },
      { path: 'correction', loadComponent: () => import('./features/correction/correction.component').then(m => m.CorrectionComponent) },
      { path: 'progress', loadComponent: () => import('./features/progress/progress.component').then(m => m.ProgressComponent) },
      { path: 'cv', loadComponent: () => import('./features/cv/cv.component').then(m => m.CvComponent) },
      { path: 'notifications', loadComponent: () => import('./features/notifications/notifications.component').then(m => m.NotificationsComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
