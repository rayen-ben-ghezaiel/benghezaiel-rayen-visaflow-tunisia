import { Pipe, PipeTransform } from '@angular/core';
import { VisaCategory } from '../../core/models';

const LABELS: Record<VisaCategory, string> = {
  TOURISM: 'Tourism',
  STUDY: 'Study',
  WORK: 'Work',
  BUSINESS: 'Business',
  OTHER: 'Other',
};

/** Custom pipe: API category code (TOURISM) -> label shown to people (Tourism). */
@Pipe({ name: 'categoryLabel' })
export class CategoryLabelPipe implements PipeTransform {
  transform(category: VisaCategory | string | null | undefined): string {
    if (!category) return '';
    return LABELS[category as VisaCategory] ?? category;
  }
}
