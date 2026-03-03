import { useMemo } from 'react';

import { mockDataStore } from '@/lib/mock/mock-data-store';
import { EMPLOYEE_SEED_DATA } from '@/lib/mock/seed-data';

const COLLECTION_KEY = 'employees';

function ensureSeeded(): void {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mockDataStore.seedCollection(COLLECTION_KEY, EMPLOYEE_SEED_DATA as any[]);
}

export const useGetAllEmployee = () => {
  ensureSeeded();

  const data = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const collection = mockDataStore.getCollection<any>(COLLECTION_KEY);
    return {
      data: collection,
    };
  }, []);

  return {
    data,
    isLoading: false,
    isError: false,
  };
};

export const useGetAllEmployeeWhite = () => {
  ensureSeeded();

  const data = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const collection = mockDataStore.getCollection<any>(COLLECTION_KEY);
    // Mock filter for white collar (just return all or filter by department if needed)
    return collection;
  }, []);

  return {
    data,
    isLoading: false,
    isError: false,
  };
};

export const useGetAllEmployeeBlue = () => {
  ensureSeeded();

  const data = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const collection = mockDataStore.getCollection<any>(COLLECTION_KEY);
    // Mock filter for blue collar
    return collection;
  }, []);

  return {
    data,
    isLoading: false,
    isError: false,
  };
};
