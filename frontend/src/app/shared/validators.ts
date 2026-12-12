import { AbstractControl, FormArray, FormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';

/** ISO country code: 2 or 3 letters (FR, DEU). Empty values are left to Validators.required. */
export const isoCodeValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = String(control.value ?? '').trim();
  if (value === '') return null;
  return /^[A-Za-z]{2,3}$/.test(value) ? null : { isoCode: true };
};

/** Password rule shared with the API: 8 to 72 characters, at least one letter and one digit. */
export const passwordStrengthValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = String(control.value ?? '');
  if (value === '') return null;
  const problems = {
    length: value.length < 8 || value.length > 72,
    letter: !/[A-Za-z]/.test(value),
    digit: !/\d/.test(value),
  };
  return Object.values(problems).some(Boolean) ? { passwordStrength: problems } : null;
};

/** Group-level validator: the two named fields must hold the same value. */
export function matchFieldsValidator(field: string, confirmField: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const first = group.get(field)?.value;
    const second = group.get(confirmField)?.value;
    return first === second ? null : { fieldsMismatch: true };
  };
}

/** Whole numbers only (processing days). */
export const integerValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = control.value;
  if (value === null || value === undefined || value === '') return null;
  return Number.isInteger(Number(value)) ? null : { integer: true };
};

/** FormArray validator: two checklist items cannot have the same name (case-insensitive). */
export const uniqueDocumentNamesValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const array = control as FormArray<FormGroup>;
  const names = array.controls
    .map((group) => String(group.get('name')?.value ?? '').trim().toLowerCase())
    .filter((name) => name !== '');
  return new Set(names).size === names.length ? null : { duplicateDocumentNames: true };
};
