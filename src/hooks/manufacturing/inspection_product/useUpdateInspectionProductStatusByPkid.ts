import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

interface Update {
  pkid: number | string;
  data: {
    status: string;
  };
}
export const useUpdateInspectionProductStatusByPkid = () => {
  return useMutation({
    mutationKey: ['approveInspectionProductByPkid'],
    mutationFn: async ({ pkid, data }: Update) => {
      const response = await AxiosService.AxiosServiceManufacturing.put(
        `inspectionProduct/status/${pkid}`,
        data,
      );
      return response.data;
    },
  });
};
