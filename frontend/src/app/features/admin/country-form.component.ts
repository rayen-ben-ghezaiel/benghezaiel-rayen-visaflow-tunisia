import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../core/api';
import { CountryService } from '../../core/country.service';
import { CountryInput } from '../../core/models';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { isoCodeValidator } from '../../shared/validators';

/** Create (/admin/countries/new) and edit (/admin/countries/:id/edit) share this form. */
@Component({
  selector: 'app-country-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSlideToggleModule,
    EmptyStateComponent,
  ],
  templateUrl: './country-form.component.html',
  styleUrl: './form.scss',
})
export class CountryFormComponent implements OnInit {
  private readonly service = inject(CountryService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    isoCode: ['', [Validators.required, isoCodeValidator]],
    description: ['', [Validators.required, Validators.maxLength(2000)]],
    isActive: [true],
  });

  protected readonly id = signal<number | null>(null);
  protected readonly loading = signal(false);
  protected readonly notFound = signal(false);
  protected readonly submitting = signal(false);
  protected readonly serverError = signal<string | null>(null);

  ngOnInit(): void {
    const rawId = this.route.snapshot.paramMap.get('id');
    if (rawId === null) return; // create mode
    const id = Number(rawId);
    this.id.set(id);
    this.loading.set(true);
    this.service.get(id).subscribe({
      next: (country) => {
        this.form.patchValue(country);
        this.loading.set(false);
      },
      error: () => {
        this.notFound.set(true);
        this.loading.set(false);
      },
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const input: CountryInput = { ...value, isoCode: value.isoCode.trim().toUpperCase(), name: value.name.trim() };
    const id = this.id();
    const request = id === null ? this.service.create(input) : this.service.update(id, input);

    this.submitting.set(true);
    this.serverError.set(null);
    request.subscribe({
      next: (country) => {
        this.snackBar.open(`${country.name} saved.`, 'Close', { duration: 4000 });
        void this.router.navigate(['/admin/countries']);
      },
      error: (error) => {
        if (error?.status === 400 || error?.status === 409 || error?.status === 404) {
          this.serverError.set(errorMessage(error));
        }
        this.submitting.set(false);
      },
    });
  }
}
