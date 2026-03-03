import { useMutation } from '@tanstack/react-query';

import { RoutingProperty } from '@/helpers/utils/manufacturing/routing';
import AxiosService from '@/services/axiosService';
interface Update {
  data: RoutingProperty[];
}
export const useBulkUpdateRouting = () => {
  return useMutation({
    mutationKey: ['bulkUpdateRouting'],
    mutationFn: async ({ data }: Update) => {
      const response = await AxiosService.AxiosServiceManufacturing.put(
        `routing/bulk`,
        data,
      );
      return response.data;
    },
  });
};
