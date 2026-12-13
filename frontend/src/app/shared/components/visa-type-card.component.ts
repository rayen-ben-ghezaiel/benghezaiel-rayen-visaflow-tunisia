import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { VisaType } from '../../core/models';
import { CategoryLabelPipe } from '../pipes/category-label.pipe';
import { ProcessingTimePipe } from '../pipes/processing-time.pipe';

/** Shows one visa type with its document checklist. Uses both custom pipes. */
@Component({
  selector: 'app-visa-type-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatCardModule, DecimalPipe, CategoryLabelPipe, ProcessingTimePipe],
  template: `
    <mat-card appearance="outlined">
      <mat-card-header>
        <mat-card-title>{{ visaType.name }}</mat-card-title>
        <mat-card-subtitle>
          <span class="chip">{{ visaType.category | categoryLabel }}</span>
        </mat-card-subtitle>
      </mat-card-header>
      <mat-card-content>
        <dl class="facts">
          <div>
            <dt>Processing time</dt>
            <dd>{{ visaType.processingDays | processingTime }}</dd>
          </div>
          <div>
            <dt>Fee (demo)</dt>
            <dd>{{ visaType.feeTnd | number: '1.0-2' }} TND</dd>
          </div>
        </dl>
        <p class="description">{{ visaType.description }}</p>

        <h3>Document checklist</h3>
        @if (visaType.requiredDocuments.length > 0) {
          <ul class="checklist">
            @for (doc of visaType.requiredDocuments; track doc.id) {
              <li>
                <span class="doc-name">{{ doc.name }}</span>
                <span class="tag" [class.tag-optional]="!doc.isMandatory">
                  {{ doc.isMandatory ? 'Required' : 'Optional' }}
                </span>
                @if (doc.description) {
                  <small>{{ doc.description }}</small>
                }
              </li>
            }
          </ul>
        } @else {
          <p class="muted">No documents listed for this visa type yet.</p>
        }
      </mat-card-content>
    </mat-card>
  `,
  styles: `
    mat-card-header {
      padding-top: 16px;
    }
    .chip {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 999px;
      background: var(--mat-sys-secondary-container);
      color: var(--mat-sys-on-secondary-container);
      font-size: 0.75rem;
      font-weight: 500;
    }
    .facts {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 32px;
      margin: 12px 0;
    }
    .facts dt {
      font-size: 0.75rem;
      color: var(--mat-sys-on-surface-variant);
    }
    .facts dd {
      margin: 0;
      font-weight: 500;
    }
    .description {
      margin: 0 0 16px;
      color: var(--mat-sys-on-surface-variant);
    }
    h3 {
      margin: 0 0 8px;
      font-size: 0.9375rem;
      font-weight: 600;
    }
    .checklist {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 8px;
    }
    .checklist li {
      display: grid;
      grid-template-columns: 1fr auto;
      column-gap: 12px;
      padding: 8px 12px;
      border-radius: 8px;
      background: var(--mat-sys-surface-container-low);
    }
    .checklist small {
      grid-column: 1 / -1;
      color: var(--mat-sys-on-surface-variant);
    }
    .tag {
      font-size: 0.75rem;
      font-weight: 500;
      color: var(--mat-sys-primary);
    }
    .tag-optional {
      color: var(--mat-sys-on-surface-variant);
    }
    .muted {
      color: var(--mat-sys-on-surface-variant);
    }
  `,
})
export class VisaTypeCardComponent {
  @Input({ required: true }) visaType!: VisaType;
}
