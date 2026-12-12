import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../core/api';
import { AuthService } from '../../core/auth.service';
import { matchFieldsValidator, passwordStrengthValidator } from '../../shared/validators';

@Component({
  selector: 'app-register',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './register.component.html',
  styleUrl: './auth.scss',
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly form = inject(NonNullableFormBuilder).group(
    {
      fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, passwordStrengthValidator]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: [matchFieldsValidator('password', 'confirmPassword')] },
  );
  protected readonly submitting = signal(false);
  protected readonly serverError = signal<string | null>(null);

  /**
   * "Passwords do not match" is an error of the whole group, so the confirm field itself stays valid
   * and Material would not display it. This matcher also flags the field when the group has the error.
   */
  protected readonly confirmMatcher: ErrorStateMatcher = {
    isErrorState: (control, form) =>
      !!control &&
      (control.invalid || !!form?.control.hasError('fieldsMismatch')) &&
      (control.touched || !!form?.submitted),
  };

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { fullName, email, password } = this.form.getRawValue();
    this.submitting.set(true);
    this.serverError.set(null);
    this.auth.register({ fullName, email, password }).subscribe({
      next: () => void this.router.navigateByUrl('/'),
      error: (error) => {
        this.serverError.set(
          error?.status === 409
            ? 'An account with this email already exists. Try logging in instead.'
            : errorMessage(error, 'Could not create the account.'),
        );
        this.submitting.set(false);
      },
    });
  }
}
