import { useMutation } from '@tanstack/react-query';

import { WorkflowUpdateProperty } from '@/helpers/utils/hrm/workflow';
import AxiosService from '@/services/axiosService';

export const useUpdateWorkflow = () => {
  return useMutation({
    mutationKey: ['updateWorkflow'],
    mutationFn: async ({
      pkid,
      data,
    }: {
      pkid: number;
      data: WorkflowUpdateProperty;
    }) => {
      const response = await AxiosService.AxiosServiceHRM.put(
        `workflow/${pkid}`,
        data,
      );
      return response.data;
    },
  });
};
