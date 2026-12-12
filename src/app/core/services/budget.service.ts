import { Injectable } from '@angular/core';
import { Budget } from '../models';
import { userCollection } from './user-collection';

@Injectable({ providedIn: 'root' })
export class BudgetService {
  private readonly col = userCollection<Budget>('budgets');

  readonly all = this.col.items;
  readonly loading = this.col.loading;

  add(b: Omit<Budget, 'id'>) { return this.col.add(b); }
  update(id: string, b: Partial<Omit<Budget, 'id'>>) { return this.col.update(id, b); }
  remove(id: string) { return this.col.remove(id); }
}
