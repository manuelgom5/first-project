import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'counter',
    loadComponent: () => import('./components/counter/counter')
  },
  {
    path: 'character',
    loadComponent: () => import('./components/character/character')
  },
  {
    path: '**',
    redirectTo: 'counter'
  }
];
