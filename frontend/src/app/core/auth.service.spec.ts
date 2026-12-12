import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService, tokenExpiry } from './auth.service';
import { authInterceptor } from './interceptors';
import { AuthResponse } from './models';

const adminSession: AuthResponse = {
  token: 'header.payload.signature',
  user: { id: 1, email: 'admin@visaflow.tn', fullName: 'VisaFlow Admin', role: 'ADMIN' },
};

function fakeJwt(payload: object): string {
  return `header.${btoa(JSON.stringify(payload))}.signature`;
}

describe('AuthService', () => {
  let http: HttpTestingController;

  function setup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    return TestBed.inject(AuthService);
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => http.verify());

  it('starts logged out', () => {
    const auth = setup();
    expect(auth.isLoggedIn()).toBe(false);
    expect(auth.isAdmin()).toBe(false);
  });

  it('login() stores the session and exposes the role', () => {
    const auth = setup();
    auth.login({ email: 'admin@visaflow.tn', password: 'secret' }).subscribe();
    http.expectOne('/api/auth/login').flush(adminSession);

    expect(auth.isLoggedIn()).toBe(true);
    expect(auth.isAdmin()).toBe(true);
    expect(auth.user()?.email).toBe('admin@visaflow.tn');
    expect(localStorage.getItem('visaflow.token')).toBe(adminSession.token);
  });

  it('adds the bearer token to API calls once logged in (interceptor)', () => {
    const auth = setup();
    auth.login({ email: 'a@b.co', password: 'x' }).subscribe();
    http.expectOne('/api/auth/login').flush(adminSession);

    // a second call, now authenticated
    auth.register({ email: 'c@d.co', password: 'x', fullName: 'C D' }).subscribe();
    const request = http.expectOne('/api/auth/register');
    expect(request.request.headers.get('Authorization')).toBe('Bearer header.payload.signature');
    request.flush(adminSession);
  });

  it('logout() clears the session and the storage', () => {
    const auth = setup();
    auth.login({ email: 'a@b.co', password: 'x' }).subscribe();
    http.expectOne('/api/auth/login').flush(adminSession);

    auth.logout(false);

    expect(auth.isLoggedIn()).toBe(false);
    expect(localStorage.getItem('visaflow.token')).toBeNull();
  });

  it('restores a valid session after a page reload', () => {
    const token = fakeJwt({ exp: Math.floor(Date.now() / 1000) + 3600 });
    localStorage.setItem('visaflow.token', token);
    localStorage.setItem('visaflow.user', JSON.stringify(adminSession.user));

    const auth = setup();

    expect(auth.isLoggedIn()).toBe(true);
    expect(auth.isAdmin()).toBe(true);
  });

  it('drops an expired stored token', () => {
    const token = fakeJwt({ exp: Math.floor(Date.now() / 1000) - 10 });
    localStorage.setItem('visaflow.token', token);
    localStorage.setItem('visaflow.user', JSON.stringify(adminSession.user));

    const auth = setup();

    expect(auth.isLoggedIn()).toBe(false);
    expect(localStorage.getItem('visaflow.token')).toBeNull();
  });

  it('tokenExpiry() reads the exp claim and tolerates garbage', () => {
    expect(tokenExpiry(fakeJwt({ exp: 100 }))).toBe(100_000);
    expect(tokenExpiry('not-a-jwt')).toBeNull();
  });
});
