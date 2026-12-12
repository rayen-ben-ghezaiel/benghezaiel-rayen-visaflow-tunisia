import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import {
  FormArray,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../core/api';
import { CountryService } from '../../core/country.service';
import { RequiredDocument, VISA_CATEGORIES, VisaCategory, VisaTypeInput } from '../../core/models';
import { VisaTypeService } from '../../core/visa-type.service';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { CategoryLabelPipe } from '../../shared/pipes/category-label.pipe';
import { integerValidator, uniqueDocumentNamesValidator } from '../../shared/validators';

type DocumentGroup = FormGroup<{
  name: FormControl<string>;
  description: FormControl<string>;
  isMandatory: FormControl<boolean>;
}>;

/**
 * Create (/admin/visa-types/new) and edit (/admin/visa-types/:id/edit).
 * The checklist is a FormArray: admins add and remove document rows dynamically.
 */
@Component({
  selector: 'app-visa-type-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    EmptyStateComponent,
    CategoryLabelPipe,
  ],
  templateUrl: './visa-type-form.component.html',
  styleUrl: './form.scss',
})
export class VisaTypeFormComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly visaTypes = inject(VisaTypeService);
  private readonly countryService = inject(CountryService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly categories = VISA_CATEGORIES;
  protected readonly countries = this.countryService.countries;

  protected readonly form = this.fb.group({
    countryId: this.fb.control<number | null>(null, Validators.required),
    category: this.fb.control<VisaCategory>('TOURISM', Validators.required),
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    description: ['', [Validators.required, Validators.maxLength(2000)]],
    processingDays: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(1),
      Validators.max(365),
      integerValidator,
    ]),
    feeTnd: this.fb.control<number | null>(null, [Validators.required, Validators.min(0), Validators.max(100000)]),
    requiredDocuments: this.fb.array<DocumentGroup>([], { validators: [uniqueDocumentNamesValidator] }),
  });

  protected readonly id = signal<number | null>(null);
  protected readonly loading = signal(false);
  protected readonly notFound = signal(false);
  protected readonly submitting = signal(false);
  protected readonly serverError = signal<string | null>(null);

  protected get documents(): FormArray<DocumentGroup> {
    return this.form.controls.requiredDocuments;
  }

  ngOnInit(): void {
    this.countryService.load();

    const rawId = this.route.snapshot.paramMap.get('id');
    if (rawId === null) {
      // Create mode. A country can be preselected from the list: /admin/visa-types/new?countryId=2
      const preselected = Number(this.route.snapshot.queryParamMap.get('countryId'));
      if (Number.isInteger(preselected) && preselected > 0) {
        this.form.controls.countryId.setValue(preselected);
      }
      return;
    }

    const id = Number(rawId);
    this.id.set(id);
    this.loading.set(true);
    this.visaTypes.get(id).subscribe({
      next: (visaType) => {
        this.form.patchValue({
          countryId: visaType.countryId,
          category: visaType.category,
          name: visaType.name,
          description: visaType.description,
          processingDays: visaType.processingDays,
          feeTnd: visaType.feeTnd,
        });
        visaType.requiredDocuments.forEach((doc) => this.documents.push(this.createDocument(doc)));
        this.loading.set(false);
      },
      error: () => {
        this.notFound.set(true);
        this.loading.set(false);
      },
    });
  }

  protected addDocument(): void {
    this.documents.push(this.createDocument());
  }

  protected removeDocument(index: number): void {
    this.documents.removeAt(index);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const input: VisaTypeInput = {
      countryId: value.countryId!,
      category: value.category,
      name: value.name.trim(),
      description: value.description.trim(),
      processingDays: Number(value.processingDays),
      feeTnd: Number(value.feeTnd),
      requiredDocuments: value.requiredDocuments.map((doc) => ({
        name: doc.name.trim(),
        description: doc.description.trim() || undefined,
        isMandatory: doc.isMandatory,
      })),
    };
    const id = this.id();
    const request = id === null ? this.visaTypes.create(input) : this.visaTypes.update(id, input);

    this.submitting.set(true);
    this.serverError.set(null);
    request.subscribe({
      next: (visaType) => {
        this.snackBar.open(`"${visaType.name}" saved.`, 'Close', { duration: 4000 });
        void this.router.navigate(['/admin/visa-types']);
      },
      error: (error) => {
        if (error?.status === 400 || error?.status === 404) {
          this.serverError.set(errorMessage(error));
        }
        this.submitting.set(false);
      },
    });
  }

  private createDocument(doc?: RequiredDocument): DocumentGroup {
    return this.fb.group({
      name: [doc?.name ?? '', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      description: [doc?.description ?? '', [Validators.maxLength(500)]],
      isMandatory: [doc?.isMandatory ?? true],
    });
  }
}
