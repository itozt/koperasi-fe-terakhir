import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useExportSerialRequestsCsv = () =>
  useMutation({
    mutationFn: async (filter?: Record<string, unknown>) => {
      const res = await AxiosService.AxiosServiceTaxation.get(
        '/tax/serial-request/export',
        { params: filter, responseType: 'blob' },
      );
      return res.data as Blob;
    },
  });

export const useExportSerialRequestsXml = () =>
  useMutation({
    mutationFn: async (filterOrIds?: Record<string, unknown>) => {
      const res = await AxiosService.AxiosServiceTaxation.get(
        '/tax/serial-request/export/xml',
        { params: filterOrIds, responseType: 'blob' },
      );
      return res.data as Blob;
    },
  });
