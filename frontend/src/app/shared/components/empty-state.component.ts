import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Reusable block for "nothing here", "not found" and error states. Extra content (buttons) is projected. */
@Component({
  selector: 'app-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="empty" [attr.role]="tone === 'error' ? 'alert' : null">
      <h2>{{ title }}</h2>
      @if (message) {
        <p>{{ message }}</p>
      }
      <div class="actions"><ng-content /></div>
    </section>
  `,
  styles: `
    .empty {
      text-align: center;
      padding: 48px 16px;
      color: var(--mat-sys-on-surface-variant);
    }
    h2 {
      margin: 0 0 8px;
      font-size: 1.25rem;
      font-weight: 500;
      color: var(--mat-sys-on-surface);
    }
    p {
      margin: 0 auto 16px;
      max-width: 44ch;
    }
    .actions {
      display: flex;
      gap: 8px;
      justify-content: center;
    }
  `,
})
export class EmptyStateComponent {
  @Input({ required: true }) title = '';
  @Input() message = '';
  @Input() tone: 'neutral' | 'error' = 'neutral';
}
