import { Pipe, PipeTransform } from '@angular/core';

/**
 * Custom pipe: turns a number of days into a friendly duration.
 *   1 -> "1 day", 10 -> "10 days", 15 -> "about 2 weeks", 60 -> "about 2 months"
 */
@Pipe({ name: 'processingTime' })
export class ProcessingTimePipe implements PipeTransform {
  transform(days: number | null | undefined): string {
    if (days === null || days === undefined || !Number.isFinite(days) || days < 1) {
      return 'Not specified';
    }
    const rounded = Math.round(days);
    if (rounded === 1) return '1 day';
    if (rounded < 14) return `${rounded} days`;
    if (rounded < 60) return `about ${Math.round(rounded / 7)} weeks`;
    return `about ${Math.round(rounded / 30)} months`;
  }
}
