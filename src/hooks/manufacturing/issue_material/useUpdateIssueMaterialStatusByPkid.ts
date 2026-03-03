import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

interface Update {
  pkid: number | string;
  data: {
    status: string;
  };
}
export const useUpdateIssueMaterialStatusByPkid = () => {
  return useMutation({
    mutationKey: ['approveIssueMaterialByPkid'],
    mutationFn: async ({ pkid, data }: Update) => {
      const response = await AxiosService.AxiosServiceManufacturing.put(
        `issueMaterial/status/${pkid}`,
        data,
      );
      return response.data;
    },
  });
};
