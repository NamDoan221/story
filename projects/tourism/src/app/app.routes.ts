import { Routes } from '@angular/router';

export const APP_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./home/home.component').then(m => m.HomeComponent),
  },
  {
    path: 'destinations',
    loadComponent: () => import('./destinations/destinations.component').then(m => m.DestinationsComponent),
  },
  {
    path: 'destinations/:slug',
    loadComponent: () => import('./destinations/destination-detail/destination-detail.component').then(m => m.DestinationDetailComponent),
  },
  {
    path: 'blog',
    loadComponent: () => import('./blog/blog.component').then(m => m.BlogComponent),
  },
  {
    path: 'blog/:slug',
    loadComponent: () => import('./blog/article/article.component').then(m => m.ArticleComponent),
  },
  {
    path: 'interactive/map',
    loadComponent: () => import('./interactive/map/map.component').then(m => m.MapComponent),
  },
  {
    path: 'interactive/quiz',
    loadComponent: () => import('./interactive/quiz/quiz.component').then(m => m.QuizComponent),
  },
  {
    path: 'interactive/planner',
    loadComponent: () => import('./interactive/planner/planner.component').then(m => m.PlannerComponent),
  },
  {
    path: 'interactive/widgets',
    loadComponent: () => import('./interactive/widgets/widgets.component').then(m => m.WidgetsComponent),
  },
  { path: '**', redirectTo: '' },
];
