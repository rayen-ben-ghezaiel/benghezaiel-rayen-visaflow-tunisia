import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CountryService } from './country.service';
import { Country } from './models';

const france: Country = { id: 1, name: 'France', isoCode: 'FR', description: 'Demo', isActive: true };
const canada: Country = { id: 2, name: 'Canada', isoCode: 'CA', description: 'Demo', isActive: false };

describe('CountryService', () => {
  let service: CountryService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(CountryService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('load() fills the signals and clears the loading flag', () => {
    service.load();
    expect(service.loading()).toBe(true);

    http.expectOne('/api/countries').flush([france, canada]);

    expect(service.loading()).toBe(false);
    expect(service.countries()).toEqual([france, canada]);
    expect(service.error()).toBeNull();
  });

  it('activeCountries hides inactive countries', () => {
    service.load();
    http.expectOne('/api/countries').flush([france, canada]);

    expect(service.activeCountries()).toEqual([france]);
  });

  it('load() exposes the API error message', () => {
    service.load();
    http.expectOne('/api/countries').flush({ message: 'Internal server error' }, { status: 500, statusText: 'Server Error' });

    expect(service.loading()).toBe(false);
    expect(service.error()).toContain('Internal server error');
    expect(service.countries()).toEqual([]);
  });

  it('create() posts the input and adds the country, sorted by name', () => {
    service.load();
    http.expectOne('/api/countries').flush([france]);

    service.create({ name: 'Canada', isoCode: 'CA', description: 'Demo', isActive: true }).subscribe();
    const request = http.expectOne('/api/countries');
    expect(request.request.method).toBe('POST');
    request.flush({ ...canada, isActive: true });

    expect(service.countries().map((c) => c.name)).toEqual(['Canada', 'France']);
  });

  it('update() replaces the country in the list', () => {
    service.load();
    http.expectOne('/api/countries').flush([france]);

    service.update(1, { name: 'France', isoCode: 'FR', description: 'Changed', isActive: true }).subscribe();
    const request = http.expectOne('/api/countries/1');
    expect(request.request.method).toBe('PUT');
    request.flush({ ...france, description: 'Changed' });

    expect(service.countries()[0].description).toBe('Changed');
  });

  it('remove() deletes the country from the list', () => {
    service.load();
    http.expectOne('/api/countries').flush([france, canada]);

    service.remove(2).subscribe();
    const request = http.expectOne('/api/countries/2');
    expect(request.request.method).toBe('DELETE');
    request.flush(null, { status: 204, statusText: 'No Content' });

    expect(service.countries()).toEqual([france]);
  });

  it('remove() keeps the list when the API refuses (409)', () => {
    service.load();
    http.expectOne('/api/countries').flush([france]);

    let status = 0;
    service.remove(1).subscribe({ error: (error) => (status = error.status) });
    http.expectOne('/api/countries/1').flush({ message: 'Still has visa types' }, { status: 409, statusText: 'Conflict' });

    expect(status).toBe(409);
    expect(service.countries()).toEqual([france]);
  });
});
