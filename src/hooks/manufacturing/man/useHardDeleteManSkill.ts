import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useHardDeleteManSkill = () => {
  return useMutation({
    mutationKey: ['hardDeletManSkill'],
    mutationFn: async (pkid: number) => {
      const response = await AxiosService.AxiosServiceManufacturing.delete(
        `manSkill/hard/${pkid}`,
      );
      return response.data;
    },
  });
};
