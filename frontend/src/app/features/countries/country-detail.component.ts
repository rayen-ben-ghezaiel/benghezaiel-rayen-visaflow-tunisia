import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EMPTY, catchError, forkJoin, map, switchMap } from 'rxjs';
import { CountryService } from '../../core/country.service';
import { Country, VisaCategory, VisaType } from '../../core/models';
import { VisaTypeService } from '../../core/visa-type.service';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { VisaTypeCardComponent } from '../../shared/components/visa-type-card.component';
import { CategoryLabelPipe } from '../../shared/pipes/category-label.pipe';

type ViewState = 'loading' | 'ready' | 'notfound' | 'error';

/** Route: /countries/:id. The id comes from the URL (route parameter). */
@Component({
  selector: 'app-country-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    MatButtonModule,
    MatButtonToggleModule,
    MatProgressSpinnerModule,
    EmptyStateComponent,
    VisaTypeCardComponent,
    CategoryLabelPipe,
  ],
  templateUrl: './country-detail.component.html',
  styleUrl: './country-detail.component.scss',
})
export class CountryDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly countries = inject(CountryService);
  private readonly visaTypeService = inject(VisaTypeService);

  protected readonly state = signal<ViewState>('loading');
  protected readonly country = signal<Country | null>(null);
  protected readonly visaTypes = signal<VisaType[]>([]);
  protected readonly category = signal<VisaCategory | 'ALL'>('ALL');

  protected readonly categories = computed(() => [...new Set(this.visaTypes().map((v) => v.category))]);
  protected readonly filtered = computed(() => {
    const selected = this.category();
    return selected === 'ALL' ? this.visaTypes() : this.visaTypes().filter((v) => v.category === selected);
  });

  constructor() {
    // Re-runs whenever the :id parameter changes, and stops when the component is destroyed.
    this.route.paramMap
      .pipe(
        map((params) => Number(params.get('id'))),
        switchMap((id) => {
          this.state.set('loading');
          this.category.set('ALL');
          return forkJoin({
            country: this.countries.get(id),
            visaTypes: this.visaTypeService.list(id),
          }).pipe(
            catchError((error) => {
              this.state.set(error?.status === 404 || error?.status === 400 ? 'notfound' : 'error');
              return EMPTY;
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe(({ country, visaTypes }) => {
        this.country.set(country);
        this.visaTypes.set(visaTypes);
        this.state.set('ready');
      });
  }

  protected selectCategory(value: VisaCategory | 'ALL'): void {
    this.category.set(value);
  }
}
