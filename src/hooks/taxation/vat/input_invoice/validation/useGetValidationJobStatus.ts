import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { ValidationJobDetailVM } from './types';

export const useGetValidationJobStatus = (jobId?: string | null) => {
  return useQuery({
    queryKey: ['input-invoice-validation-job', jobId],
    queryFn: async () => {
      if (!jobId) return null as unknown as ValidationJobDetailVM;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `tax/upload-job/${jobId}`,
      );
      return data.data as ValidationJobDetailVM;
    },
    enabled: !!jobId,
  });
};

export default useGetValidationJobStatus;
