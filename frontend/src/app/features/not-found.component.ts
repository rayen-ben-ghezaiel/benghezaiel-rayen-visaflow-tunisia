import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { EmptyStateComponent } from '../shared/components/empty-state.component';

@Component({
  selector: 'app-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatButtonModule, EmptyStateComponent],
  template: `
    <app-empty-state title="Page not found" message="The page you are looking for does not exist.">
      <a mat-flat-button routerLink="/">Back to destinations</a>
    </app-empty-state>
  `,
})
export class NotFoundComponent {}
