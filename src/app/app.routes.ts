import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/services/auth.guard';

const auth = () => import('./features/auth/auth.component').then((m) => m.AuthComponent);

export const routes: Routes = [
  { path: 'login', canActivate: [guestGuard], data: { mode: 'login' }, title: 'Sign in · FinTrack', loadComponent: auth },
  { path: 'register', canActivate: [guestGuard], data: { mode: 'register' }, title: 'Create account · FinTrack', loadComponent: auth },
  { path: 'forgot-password', canActivate: [guestGuard], data: { mode: 'forgot' }, title: 'Reset password · FinTrack', loadComponent: auth },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell.component').then((m) => m.ShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard', title: 'Dashboard · FinTrack',
        data: { heading: 'Dashboard', subtitle: 'Your financial overview at a glance.' },
        loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'transactions', title: 'Transactions · FinTrack',
        data: { heading: 'Transactions', subtitle: 'Every movement of your money in one place.' },
        loadComponent: () => import('./features/transactions/transactions.component').then((m) => m.TransactionsComponent),
      },
      {
        path: 'expenses', title: 'Expenses · FinTrack',
        data: { heading: 'Expenses', subtitle: 'Track what you spend, by category.', type: 'expense' },
        loadComponent: () => import('./features/finance-list/finance-list.component').then((m) => m.FinanceListComponent),
      },
      {
        path: 'income', title: 'Income · FinTrack',
        data: { heading: 'Income', subtitle: 'Follow every source of income.', type: 'income' },
        loadComponent: () => import('./features/finance-list/finance-list.component').then((m) => m.FinanceListComponent),
      },
      {
        path: 'budgets', title: 'Budgets · FinTrack',
        data: { heading: 'Budgets', subtitle: 'Set limits and stay on top of your spending.' },
        loadComponent: () => import('./features/budgets/budgets.component').then((m) => m.BudgetsComponent),
      },
      {
        path: 'goals', title: 'Savings Goals · FinTrack',
        data: { heading: 'Savings Goals', subtitle: 'Save for what matters and pay off debt.' },
        loadComponent: () => import('./features/goals/goals.component').then((m) => m.GoalsComponent),
      },
      {
        path: 'reports', title: 'Reports · FinTrack',
        data: { heading: 'Reports', subtitle: 'Understand your financial progress over time.' },
        loadComponent: () => import('./features/reports/reports.component').then((m) => m.ReportsComponent),
      },
      {
        path: 'settings', title: 'Settings · FinTrack',
        data: { heading: 'Settings', subtitle: 'Manage your profile and preferences.' },
        loadComponent: () => import('./features/settings/settings.component').then((m) => m.SettingsComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
