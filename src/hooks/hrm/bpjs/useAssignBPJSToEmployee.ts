import { useMutation } from '@tanstack/react-query';

import { AssignBPJSProperty } from '@/helpers/utils/hrm/bpjs';
import AxiosService from '@/services/axiosService';

export const useAssignBPJSToEmployee = () => {
  return useMutation({
    mutationKey: ['assignBPJSToEmployee'],
    mutationFn: async ({
      employeePkid,
      data,
    }: {
      employeePkid: string;
      data: AssignBPJSProperty[];
    }) => {
      try {
        const response = await AxiosService.AxiosServiceHRM.post(
          `/bpjs/assign/${employeePkid}`,
          data,
        );
        return response.data;
      } catch {
        throw new Error('Error assigning BPJS to employee');
      }
    },
  });
};
