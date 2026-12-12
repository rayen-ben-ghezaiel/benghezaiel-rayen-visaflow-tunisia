import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL, errorMessage } from './api';
import { Country, CountryInput } from './models';

const byName = (a: Country, b: Country) => a.name.localeCompare(b.name);

/**
 * Countries state, kept in Signals. Screens read the signals; the service is the only place
 * that talks to the API and updates them after each create / update / delete.
 */
@Injectable({ providedIn: 'root' })
export class CountryService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/countries`;

  private readonly _countries = signal<Country[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly countries = this._countries.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  /** What applicants see: inactive countries are hidden from the public list. */
  readonly activeCountries = computed(() => this._countries().filter((country) => country.isActive));

  load(): void {
    this._loading.set(true);
    this._error.set(null);
    this.http.get<Country[]>(this.url).subscribe({
      next: (countries) => {
        this._countries.set(countries);
        this._loading.set(false);
      },
      error: (error) => {
        this._error.set(errorMessage(error, 'Could not load the countries.'));
        this._loading.set(false);
      },
    });
  }

  get(id: number): Observable<Country> {
    return this.http.get<Country>(`${this.url}/${id}`);
  }

  create(input: CountryInput): Observable<Country> {
    return this.http
      .post<Country>(this.url, input)
      .pipe(tap((created) => this._countries.update((list) => [...list, created].sort(byName))));
  }

  update(id: number, input: CountryInput): Observable<Country> {
    return this.http
      .put<Country>(`${this.url}/${id}`, input)
      .pipe(
        tap((updated) =>
          this._countries.update((list) => list.map((c) => (c.id === id ? updated : c)).sort(byName)),
        ),
      );
  }

  remove(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.url}/${id}`)
      .pipe(tap(() => this._countries.update((list) => list.filter((c) => c.id !== id))));
  }
}
