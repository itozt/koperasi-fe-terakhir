import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

interface Update {
  data: {
    status: string;
  };
}
export const useBulkUpdateIssueMaterialStatusByPkid = () => {
  return useMutation({
    mutationKey: ['approveIssueMaterialByPkid'],
    mutationFn: async ({ data }: Update) => {
      const response = await AxiosService.AxiosServiceManufacturing.put(
        `issueProduct/status/bulk`,
        data,
      );
      return response.data;
    },
  });
};
