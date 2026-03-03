import { useMutation } from '@tanstack/react-query';

import { WorkCentreProperty } from '@/helpers/utils/manufacturing/work_centre';
import AxiosService from '@/services/axiosService';
interface Update {
  pkid: number | string;
  data: WorkCentreProperty;
}
export const useUpdateWorkCenter = () => {
  return useMutation({
    mutationKey: ['updateWorkCentreByPkid'],
    mutationFn: async ({ pkid, data }: Update) => {
      const response = await AxiosService.AxiosServiceManufacturing.put(
        `workCenter/${pkid}`,
        data,
      );
      return response.data;
    },
  });
};
