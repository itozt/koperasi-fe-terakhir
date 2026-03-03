import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

interface Update {
  data: {
    status: string;
  };
}
export const useBulkUpdateInspectionProductStatusByPkid = () => {
  return useMutation({
    mutationKey: ['approveInspectionProductByPkid'],
    mutationFn: async ({ data }: Update) => {
      const response = await AxiosService.AxiosServiceManufacturing.put(
        `inspectionProduct/status/bulk`,
        data,
      );
      return response.data;
    },
  });
};
