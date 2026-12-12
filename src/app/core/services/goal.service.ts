import { Injectable } from '@angular/core';
import { round2 } from '../format';
import { Goal } from '../models';
import { todayIso } from '../date-utils';
import { userCollection } from './user-collection';

@Injectable({ providedIn: 'root' })
export class GoalService {
  private readonly col = userCollection<Goal>('goals');

  readonly all = this.col.items;
  readonly loading = this.col.loading;

  add(g: Omit<Goal, 'id'>) { return this.col.add(g); }
  update(id: string, g: Partial<Omit<Goal, 'id'>>) { return this.col.update(id, g); }
  remove(id: string) { return this.col.remove(id); }

  /** Adds a contribution (or debt payment) and records it in the goal's history. */
  addMoney(goal: Goal, amount: number, date = todayIso()) {
    return this.col.update(goal.id, {
      saved: round2(goal.saved + amount),
      deposits: [...(goal.deposits ?? []), { date, amount }],
    });
  }
}
