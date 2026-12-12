import { Injectable } from '@angular/core';
import { Transaction } from '../models';
import { userCollection } from './user-collection';

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private readonly col = userCollection<Transaction>('transactions');

  readonly all = this.col.items;
  readonly loading = this.col.loading;
  readonly error = this.col.error;

  add(tx: Omit<Transaction, 'id'>) { return this.col.add(tx); }
  update(id: string, tx: Partial<Omit<Transaction, 'id'>>) { return this.col.update(id, tx); }
  remove(id: string) { return this.col.remove(id); }
}
