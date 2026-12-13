import { FormArray, FormControl, FormGroup } from '@angular/forms';
import {
  integerValidator,
  isoCodeValidator,
  matchFieldsValidator,
  passwordStrengthValidator,
  uniqueDocumentNamesValidator,
} from './validators';

describe('custom validators', () => {
  it('isoCodeValidator accepts 2 or 3 letters and rejects the rest', () => {
    expect(isoCodeValidator(new FormControl('FR'))).toBeNull();
    expect(isoCodeValidator(new FormControl('deu'))).toBeNull();
    expect(isoCodeValidator(new FormControl(''))).toBeNull(); // left to Validators.required
    expect(isoCodeValidator(new FormControl('F'))).toEqual({ isoCode: true });
    expect(isoCodeValidator(new FormControl('F1'))).toEqual({ isoCode: true });
    expect(isoCodeValidator(new FormControl('FRAN'))).toEqual({ isoCode: true });
  });

  it('passwordStrengthValidator enforces length, a letter and a digit', () => {
    expect(passwordStrengthValidator(new FormControl('Passw0rdOk'))).toBeNull();
    expect(passwordStrengthValidator(new FormControl('short1'))).not.toBeNull();
    expect(passwordStrengthValidator(new FormControl('onlyletters'))).not.toBeNull();
    expect(passwordStrengthValidator(new FormControl('12345678'))).not.toBeNull();
    expect(passwordStrengthValidator(new FormControl('a1'.repeat(40)))).not.toBeNull(); // 80 > 72
  });

  it('matchFieldsValidator compares two controls of a group', () => {
    const group = new FormGroup(
      { password: new FormControl('abc12345'), confirm: new FormControl('abc12345') },
      { validators: [matchFieldsValidator('password', 'confirm')] },
    );
    expect(group.valid).toBe(true);

    group.controls.confirm.setValue('different1');
    expect(group.errors).toEqual({ fieldsMismatch: true });
  });

  it('integerValidator rejects decimals', () => {
    expect(integerValidator(new FormControl(15))).toBeNull();
    expect(integerValidator(new FormControl(null))).toBeNull();
    expect(integerValidator(new FormControl(1.5))).toEqual({ integer: true });
  });

  it('uniqueDocumentNamesValidator detects duplicates ignoring case and spaces', () => {
    const doc = (name: string) => new FormGroup({ name: new FormControl(name) });
    expect(uniqueDocumentNamesValidator(new FormArray([doc('Passport'), doc('Photo')]))).toBeNull();
    expect(uniqueDocumentNamesValidator(new FormArray([doc('Passport'), doc(' passport ')]))).toEqual({
      duplicateDocumentNames: true,
    });
    expect(uniqueDocumentNamesValidator(new FormArray([doc(''), doc('')]))).toBeNull(); // empty names are "required" errors
  });
});
