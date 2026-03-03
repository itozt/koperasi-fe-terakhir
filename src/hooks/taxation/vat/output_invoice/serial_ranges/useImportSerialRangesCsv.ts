import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { ImportCsvResponse } from './types';

export const useImportSerialRangesCsv = () => {
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/invoice-serial-range/import',
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        },
      );
      return data as ImportCsvResponse;
    },
  });
};

export default useImportSerialRangesCsv;
