import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Country } from '../../core/models';
import { CountryCardComponent } from './country-card.component';

const germany: Country = {
  id: 7,
  name: 'Germany',
  isoCode: 'DE',
  description: 'Tourism, study and skilled work.',
  isActive: true,
};

describe('CountryCardComponent', () => {
  let fixture: ComponentFixture<CountryCardComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CountryCardComponent] }).compileComponents();
    fixture = TestBed.createComponent(CountryCardComponent);
    fixture.componentInstance.country = germany;
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;
  });

  it('shows the country name, ISO code and description (@Input)', () => {
    expect(element.textContent).toContain('Germany');
    expect(element.textContent).toContain('DE');
    expect(element.textContent).toContain('Tourism, study and skilled work.');
  });

  it('emits the country when the button is clicked (@Output)', () => {
    const emitted: Country[] = [];
    fixture.componentInstance.selected.subscribe((country) => emitted.push(country));

    element.querySelector('button')!.click();

    expect(emitted).toEqual([germany]);
  });

  it('gives the button an accessible name that includes the country', () => {
    expect(element.querySelector('button')!.textContent).toContain('View visa types for Germany');
  });
});

@Component({
  imports: [CountryCardComponent],
  template: `<app-country-card [country]="country" (selected)="picked = $event" />`,
})
class HostComponent {
  country = germany;
  picked: Country | null = null;
}

describe('CountryCardComponent inside a parent', () => {
  it('lets the parent receive the selected country', async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();

    (fixture.nativeElement as HTMLElement).querySelector('button')!.click();

    expect(fixture.componentInstance.picked).toEqual(germany);
  });
});
