import { useMutation } from '@tanstack/react-query';

import { WorkCentreProperty } from '@/helpers/utils/manufacturing/work_centre';
import AxiosService from '@/services/axiosService';

export const useCreateWorkCenter = () => {
  return useMutation({
    mutationKey: ['createMan'],
    mutationFn: async (data: WorkCentreProperty) => {
      const response = await AxiosService.AxiosServiceManufacturing.post(
        'workCenter',
        data,
      );
      return response.data;
    },
  });
};
