import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL, errorMessage } from './api';
import { VisaType, VisaTypeInput } from './models';

/** Visa types state (used by the admin list) plus direct reads for the public pages. */
@Injectable({ providedIn: 'root' })
export class VisaTypeService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/visa-types`;

  private readonly _visaTypes = signal<VisaType[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly visaTypes = this._visaTypes.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  /** Loads the admin list, optionally for one country. */
  load(countryId?: number): void {
    this._loading.set(true);
    this._error.set(null);
    this.list(countryId).subscribe({
      next: (visaTypes) => {
        this._visaTypes.set(visaTypes);
        this._loading.set(false);
      },
      error: (error) => {
        this._error.set(errorMessage(error, 'Could not load the visa types.'));
        this._loading.set(false);
      },
    });
  }

  list(countryId?: number): Observable<VisaType[]> {
    let params = new HttpParams();
    if (countryId !== undefined) params = params.set('countryId', countryId);
    return this.http.get<VisaType[]>(this.url, { params });
  }

  get(id: number): Observable<VisaType> {
    return this.http.get<VisaType>(`${this.url}/${id}`);
  }

  create(input: VisaTypeInput): Observable<VisaType> {
    return this.http.post<VisaType>(this.url, input);
  }

  update(id: number, input: VisaTypeInput): Observable<VisaType> {
    return this.http.put<VisaType>(`${this.url}/${id}`, input);
  }

  remove(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.url}/${id}`)
      .pipe(tap(() => this._visaTypes.update((list) => list.filter((v) => v.id !== id))));
  }
}
