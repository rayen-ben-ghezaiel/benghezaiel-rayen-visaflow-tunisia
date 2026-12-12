import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { API_URL } from './api';
import { AuthService } from './auth.service';

/** Adds "Authorization: Bearer <jwt>" to every call to our API when someone is logged in. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const token = inject(AuthService).token();
  if (token && request.url.startsWith(API_URL)) {
    return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
  }
  return next(request);
};

/**
 * Centralized handling of errors that no single screen should deal with alone:
 * network down, expired session, forbidden, server crash. Validation errors (400),
 * "not found" (404) and conflicts (409) are left to the screen, which knows the context.
 * The error is always re-thrown so the caller can still react.
 */
export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  const snackBar = inject(MatSnackBar);
  const auth = inject(AuthService);
  const router = inject(Router);

  const notify = (message: string) => snackBar.open(message, 'Close', { duration: 6000 });
  const isCredentialsCall =
    request.url.startsWith(`${API_URL}/auth/login`) || request.url.startsWith(`${API_URL}/auth/register`);

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 0) {
        notify('Cannot reach the server. Check your connection and try again.');
      } else if (error.status === 401 && !isCredentialsCall) {
        const returnUrl = router.url;
        auth.logout(false);
        notify('Your session has expired. Please log in again.');
        void router.navigate(['/login'], { queryParams: { returnUrl } });
      } else if (error.status === 403) {
        notify('You do not have permission to do that.');
      } else if (error.status >= 500) {
        notify('Something went wrong on the server. Please try again.');
      }
      return throwError(() => error);
    }),
  );
};
