import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Transaction } from '../../core/models';
import { FriendlyDatePipe } from '../pipes/friendly-date.pipe';
import { InitialsPipe } from '../pipes/initials.pipe';
import { MoneyPipe } from '../pipes/money.pipe';
import { IconComponent } from './icon.component';
import { RowMenuComponent } from './row-menu.component';

@Component({
  selector: 'app-transactions-table',
  imports: [InitialsPipe, MoneyPipe, FriendlyDatePipe, RowMenuComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="table-scroll">
      <table>
        <thead>
          <tr><th>Transaction</th><th>Category</th><th>Date</th><th>Amount</th><th><span class="sr-only">Actions</span></th></tr>
        </thead>
        <tbody>
          @for (t of rows(); track t.id) {
            <tr>
              <td>
                <div class="merchant">
                  <span>{{ t.description | initials }}</span>
                  <strong>{{ t.description }}</strong>
                  @if (t.recurring) { <em class="recurring-chip" title="Recurring {{ t.frequency }}"><app-icon name="repeat" [size]="11" />{{ t.frequency }}</em> }
                </div>
              </td>
              <td><span class="category-tag">{{ t.category }}</span></td>
              <td>{{ t.date | friendlyDate }}</td>
              <td [class]="t.type">{{ (t.type === 'income' ? t.amount : -t.amount) | money:'sign' }}</td>
              <td>
                @if (editable()) {
                  <app-row-menu [label]="'Actions for ' + t.description" (edit)="edit.emit(t)" (remove)="remove.emit(t)" />
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class TransactionsTableComponent {
  readonly rows = input.required<Transaction[]>();
  readonly editable = input(true);
  readonly edit = output<Transaction>();
  readonly remove = output<Transaction>();
}
