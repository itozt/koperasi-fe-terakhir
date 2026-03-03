import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BulkIdsResult } from './types';

export const useBulkSoftDeleteSerialRequests = () =>
  useMutation({
    mutationFn: async (ids: string[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        '/tax/serial-request/bulk/soft',
        { data: { ids } },
      );
      return data.data as BulkIdsResult;
    },
  });

export const useBulkHardDeleteSerialRequests = () =>
  useMutation({
    mutationFn: async (ids: string[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        '/tax/serial-request/bulk/hard',
        { data: { ids } },
      );
      return data.data as BulkIdsResult;
    },
  });

export const useBulkRestoreSerialRequests = () =>
  useMutation({
    mutationFn: async (ids: string[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/serial-request/bulk/restore',
        { ids },
      );
      return data.data as BulkIdsResult;
    },
  });
