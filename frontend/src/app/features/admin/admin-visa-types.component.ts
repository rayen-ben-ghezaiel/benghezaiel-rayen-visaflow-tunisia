import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../../core/api';
import { CountryService } from '../../core/country.service';
import { VisaType } from '../../core/models';
import { VisaTypeService } from '../../core/visa-type.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { CategoryLabelPipe } from '../../shared/pipes/category-label.pipe';
import { ProcessingTimePipe } from '../../shared/pipes/processing-time.pipe';

@Component({
  selector: 'app-admin-visa-types',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    DecimalPipe,
    MatButtonModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatTableModule,
    EmptyStateComponent,
    CategoryLabelPipe,
    ProcessingTimePipe,
  ],
  templateUrl: './admin-visa-types.component.html',
  styleUrl: './admin.scss',
})
export class AdminVisaTypesComponent implements OnInit {
  private readonly visaTypeService = inject(VisaTypeService);
  private readonly countryService = inject(CountryService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly visaTypes = this.visaTypeService.visaTypes;
  protected readonly loading = this.visaTypeService.loading;
  protected readonly error = this.visaTypeService.error;
  protected readonly countries = this.countryService.countries;
  protected readonly countryFilter = signal<number | null>(null);
  protected readonly columns = ['name', 'country', 'category', 'processing', 'fee', 'documents', 'actions'];

  /** id -> name, so the table can show the country name without another API call. */
  private readonly countryNames = computed(() => new Map(this.countries().map((c) => [c.id, c.name])));

  ngOnInit(): void {
    this.countryService.load();
    this.visaTypeService.load();
  }

  protected countryName(id: number): string {
    return this.countryNames().get(id) ?? `#${id}`;
  }

  protected filterByCountry(countryId: number | null): void {
    this.countryFilter.set(countryId);
    this.visaTypeService.load(countryId ?? undefined);
  }

  protected reload(): void {
    this.visaTypeService.load(this.countryFilter() ?? undefined);
  }

  protected confirmDelete(visaType: VisaType): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: `Delete "${visaType.name}"?`,
          message: 'Its document checklist is deleted with it. This cannot be undone.',
          confirmLabel: 'Delete',
        },
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) this.delete(visaType);
      });
  }

  private delete(visaType: VisaType): void {
    this.visaTypeService.remove(visaType.id).subscribe({
      next: () => this.snackBar.open(`"${visaType.name}" deleted.`, 'Close', { duration: 4000 }),
      error: (error) => {
        if (error?.status === 409 || error?.status === 404) {
          this.snackBar.open(errorMessage(error), 'Close', { duration: 7000 });
        }
      },
    });
  }
}
