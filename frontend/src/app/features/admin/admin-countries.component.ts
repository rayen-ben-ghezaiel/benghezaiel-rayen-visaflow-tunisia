import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../../core/api';
import { CountryService } from '../../core/country.service';
import { Country } from '../../core/models';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';

/** Admin list of countries with edit and delete actions (the "R" and "D" of CRUD). */
@Component({
  selector: 'app-admin-countries',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatButtonModule, MatProgressSpinnerModule, MatTableModule, EmptyStateComponent],
  templateUrl: './admin-countries.component.html',
  styleUrl: './admin.scss',
})
export class AdminCountriesComponent implements OnInit {
  private readonly service = inject(CountryService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly countries = this.service.countries;
  protected readonly loading = this.service.loading;
  protected readonly error = this.service.error;
  protected readonly columns = ['name', 'isoCode', 'status', 'actions'];

  ngOnInit(): void {
    this.service.load();
  }

  protected reload(): void {
    this.service.load();
  }

  protected confirmDelete(country: Country): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: `Delete ${country.name}?`,
          message: 'This cannot be undone. A country that still has visa types cannot be deleted.',
          confirmLabel: 'Delete',
        },
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) this.delete(country);
      });
  }

  private delete(country: Country): void {
    this.service.remove(country.id).subscribe({
      next: () => this.snackBar.open(`${country.name} deleted.`, 'Close', { duration: 4000 }),
      error: (error) => {
        if (error?.status === 409 || error?.status === 404) {
          this.snackBar.open(errorMessage(error), 'Close', { duration: 7000 });
        }
      },
    });
  }
}
