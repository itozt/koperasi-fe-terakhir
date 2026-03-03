import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

interface Update {
  pkid: number | string;
  data: {
    status: string;
  };
}
export const useUpdateReceiveProductStatusByPkid = () => {
  return useMutation({
    mutationKey: ['approveReceiveProductByPkid'],
    mutationFn: async ({ pkid, data }: Update) => {
      const response = await AxiosService.AxiosServiceManufacturing.put(
        `receiveProduct/status/${pkid}`,
        data,
      );
      return response.data;
    },
  });
};
