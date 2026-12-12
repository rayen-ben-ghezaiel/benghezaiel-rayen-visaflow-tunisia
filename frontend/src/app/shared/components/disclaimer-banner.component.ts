import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Business rule: VisaFlow is NOT an official channel. This banner is shown on every page. */
@Component({
  selector: 'app-disclaimer-banner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="banner" role="note">
      <strong>Unofficial platform.</strong>
      VisaFlow is not an embassy or a visa center. Information shown here is demo data, not official
      requirements: always check the official consular website.
    </div>
  `,
  styles: `
    .banner {
      background: var(--mat-sys-tertiary-container);
      color: var(--mat-sys-on-tertiary-container);
      font-size: 0.8125rem;
      line-height: 1.4;
      padding: 8px 16px;
      text-align: center;
    }
  `,
})
export class DisclaimerBannerComponent {}
