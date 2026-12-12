import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { AuthService } from './auth.service';
import { adminGuard, guestGuard } from './guards';

describe('route guards', () => {
  const loggedIn = signal(false);
  const admin = signal(false);

  const run = (guard: typeof adminGuard, url = '/admin/countries') =>
    TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot),
    );

  beforeEach(() => {
    loggedIn.set(false);
    admin.set(false);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { isLoggedIn: loggedIn, isAdmin: admin } },
      ],
    });
  });

  const asPath = (result: unknown) => TestBed.inject(Router).serializeUrl(result as UrlTree);

  it('adminGuard sends an anonymous visitor to /login with the return URL', () => {
    expect(asPath(run(adminGuard))).toBe('/login?returnUrl=%2Fadmin%2Fcountries');
  });

  it('adminGuard sends a logged-in applicant home', () => {
    loggedIn.set(true);
    expect(asPath(run(adminGuard))).toBe('/');
  });

  it('adminGuard lets an admin in', () => {
    loggedIn.set(true);
    admin.set(true);
    expect(run(adminGuard)).toBe(true);
  });

  it('guestGuard lets anonymous visitors see /login but sends logged-in users home', () => {
    expect(run(guestGuard)).toBe(true);
    loggedIn.set(true);
    expect(asPath(run(guestGuard))).toBe('/');
  });
});
