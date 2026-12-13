import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { Country } from '../../core/models';

/**
 * Reusable presentational component (parent -> child with @Input, child -> parent with @Output).
 * It knows nothing about routing or services: the parent decides what "selected" does.
 */
@Component({
  selector: 'app-country-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatCardModule, MatButtonModule],
  template: `
    <mat-card appearance="outlined" class="card">
      <mat-card-header>
        <span class="iso" aria-hidden="true">{{ country.isoCode }}</span>
        <mat-card-title>{{ country.name }}</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <p class="description">{{ country.description }}</p>
      </mat-card-content>
      <mat-card-actions>
        <button mat-button type="button" (click)="selected.emit(country)">
          View visa types<span class="sr-only"> for {{ country.name }}</span>
        </button>
      </mat-card-actions>
    </mat-card>
  `,
  styles: `
    .card {
      height: 100%;
      display: flex;
      flex-direction: column;
    }
    mat-card-header {
      align-items: center;
      gap: 12px;
      padding-top: 16px;
    }
    .iso {
      display: inline-grid;
      place-items: center;
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
      font-weight: 600;
      letter-spacing: 0.04em;
    }
    mat-card-content {
      flex: 1;
    }
    .description {
      margin: 12px 0 0;
      color: var(--mat-sys-on-surface-variant);
      display: -webkit-box;
      -webkit-line-clamp: 3;
      line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  `,
})
export class CountryCardComponent {
  @Input({ required: true }) country!: Country;
  @Output() selected = new EventEmitter<Country>();
}
