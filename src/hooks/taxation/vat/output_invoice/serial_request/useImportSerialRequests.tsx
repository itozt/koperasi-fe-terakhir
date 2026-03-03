import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { ImportSerialRequestsResult } from './types';

export const useImportSerialRequests = () =>
  useMutation({
    mutationFn: async (file: File) => {
      const form = new FormData();
      form.append('file', file);
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/serial-request/import',
        form,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );
      return data.data as ImportSerialRequestsResult;
    },
  });
