import { Routes } from '@angular/router';
import { adminGuard, guestGuard } from './core/guards';

export const routes: Routes = [
  {
    path: '',
    title: 'Destinations - VisaFlow',
    loadComponent: () =>
      import('./features/countries/countries-list.component').then((m) => m.CountriesListComponent),
  },
  {
    // :id is a route parameter, read in the component with ActivatedRoute
    path: 'countries/:id',
    title: 'Destination - VisaFlow',
    loadComponent: () =>
      import('./features/countries/country-detail.component').then((m) => m.CountryDetailComponent),
  },
  {
    path: 'login',
    title: 'Log in - VisaFlow',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    title: 'Create account - VisaFlow',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/register.component').then((m) => m.RegisterComponent),
  },
  {
    // Everything under /admin requires an authenticated ADMIN (the API enforces it too).
    path: 'admin',
    canActivate: [adminGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'countries' },
      {
        path: 'countries',
        title: 'Manage countries - VisaFlow',
        loadComponent: () =>
          import('./features/admin/admin-countries.component').then((m) => m.AdminCountriesComponent),
      },
      {
        path: 'countries/new',
        title: 'New country - VisaFlow',
        loadComponent: () => import('./features/admin/country-form.component').then((m) => m.CountryFormComponent),
      },
      {
        path: 'countries/:id/edit',
        title: 'Edit country - VisaFlow',
        loadComponent: () => import('./features/admin/country-form.component').then((m) => m.CountryFormComponent),
      },
      {
        path: 'visa-types',
        title: 'Manage visa types - VisaFlow',
        loadComponent: () =>
          import('./features/admin/admin-visa-types.component').then((m) => m.AdminVisaTypesComponent),
      },
      {
        path: 'visa-types/new',
        title: 'New visa type - VisaFlow',
        loadComponent: () =>
          import('./features/admin/visa-type-form.component').then((m) => m.VisaTypeFormComponent),
      },
      {
        path: 'visa-types/:id/edit',
        title: 'Edit visa type - VisaFlow',
        loadComponent: () =>
          import('./features/admin/visa-type-form.component').then((m) => m.VisaTypeFormComponent),
      },
    ],
  },
  {
    path: '**',
    title: 'Page not found - VisaFlow',
    loadComponent: () => import('./features/not-found.component').then((m) => m.NotFoundComponent),
  },
];
