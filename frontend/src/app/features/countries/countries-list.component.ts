import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router } from '@angular/router';
import { CountryService } from '../../core/country.service';
import { Country } from '../../core/models';
import { CountryCardComponent } from '../../shared/components/country-card.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';

@Component({
  selector: 'app-countries-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    CountryCardComponent,
    EmptyStateComponent,
  ],
  templateUrl: './countries-list.component.html',
  styleUrl: './countries-list.component.scss',
})
export class CountriesListComponent implements OnInit {
  private readonly countries = inject(CountryService);
  private readonly router = inject(Router);

  protected readonly loading = this.countries.loading;
  protected readonly error = this.countries.error;
  protected readonly search = signal('');

  /** Active countries matching the search box. Recomputed automatically when either input changes. */
  protected readonly visible = computed(() => {
    const query = this.search().trim().toLowerCase();
    return this.countries
      .activeCountries()
      .filter((c) => !query || c.name.toLowerCase().includes(query) || c.isoCode.toLowerCase().includes(query));
  });
  protected readonly hasAny = computed(() => this.countries.activeCountries().length > 0);

  ngOnInit(): void {
    this.countries.load();
  }

  protected reload(): void {
    this.countries.load();
  }

  protected onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  protected open(country: Country): void {
    void this.router.navigate(['/countries', country.id]);
  }
}
