/**
 * Local DB - Mock database for client-side data storage
 * Simple in-memory database for mock data operations
 */

import { CURRENCY_SEED_DATA } from './seed-data/currencies';
import {
  JOURNAL_DETAIL_SEED_DATA,
  JOURNAL_VOUCHER_SEED_DATA,
} from './seed-data/journals';
import {
  PERIOD_END_EXCHANGE_RATE_SEED_DATA,
  PERIOD_END_SEED_DATA,
} from './seed-data/period-end';

// Collection storage
const collections: Record<string, Array<Record<string, unknown>>> = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  period_end: [...PERIOD_END_SEED_DATA] as any,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  period_end_exchange_rate: [...PERIOD_END_EXCHANGE_RATE_SEED_DATA] as any,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  journal_voucher: [...JOURNAL_VOUCHER_SEED_DATA] as any,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  journal_detail: [...JOURNAL_DETAIL_SEED_DATA] as any,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  currency: [...CURRENCY_SEED_DATA] as any,
};

export interface LocalDb {
  findAll<T>(collectionKey: string): T[];
  findById<T>(collectionKey: string, id: number): T | undefined;
  insert<T extends { id: number }>(collectionKey: string, item: T): T;
  update<T extends { id: number }>(
    collectionKey: string,
    id: number,
    updates: Partial<T>,
  ): T | undefined;
  delete(collectionKey: string, id: number): boolean;
}

export function useLocalDb(): LocalDb {
  return {
    findAll<T>(collectionKey: string): T[] {
      return (collections[collectionKey] || []) as T[];
    },

    findById<T>(collectionKey: string, id: number): T | undefined {
      const collection = collections[collectionKey] || [];
      return collection.find(
        (item: Record<string, unknown>) => item.id === id,
      ) as T | undefined;
    },

    insert<T extends { id: number }>(collectionKey: string, item: T): T {
      if (!collections[collectionKey]) {
        collections[collectionKey] = [];
      }
      collections[collectionKey].push(item as Record<string, unknown>);
      return item;
    },

    update<T extends { id: number }>(
      collectionKey: string,
      id: number,
      updates: Partial<T>,
    ): T | undefined {
      const collection = collections[collectionKey];
      if (!collection) return undefined;

      const index = collection.findIndex(
        (item: Record<string, unknown>) => item.id === id,
      );
      if (index === -1) return undefined;

      collection[index] = { ...collection[index], ...updates };
      return collection[index] as T;
    },

    delete(collectionKey: string, id: number): boolean {
      const collection = collections[collectionKey];
      if (!collection) return false;

      const index = collection.findIndex(
        (item: Record<string, unknown>) => item.id === id,
      );
      if (index === -1) return false;

      collection.splice(index, 1);
      return true;
    },
  };
}
