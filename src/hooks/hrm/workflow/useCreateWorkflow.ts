import { useMutation } from '@tanstack/react-query';

import { workflowProperty } from '@/helpers/utils/hrm/workflow';
import AxiosService from '@/services/axiosService';

export const useCreateWorkflow = () => {
  return useMutation({
    mutationKey: ['createWorkflow'],
    mutationFn: async (payload: workflowProperty) => {
      const { data } = await AxiosService.AxiosServiceHRM.post(
        'workflow',
        payload,
      );
      return data;
    },
  });
};
