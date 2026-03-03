import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useForceUnmaintenance = () => {
  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await AxiosService.AxiosServiceFixedAsset.patch(
        `/asset_maintenance/${id}/force-unmaintenance`,
      );
      return data.data;
    },
  });
};
