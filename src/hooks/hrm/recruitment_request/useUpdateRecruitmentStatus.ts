import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

interface UpdateRecruitmentStatusParams {
  id: number | string;
  status: 'DRAFTED' | 'APPROVED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELED';
}

export const useUpdateRecruitmentStatus = () => {
  return useMutation({
    mutationKey: ['updateRecruitmentStatusById'],
    mutationFn: async ({ id, status }: UpdateRecruitmentStatusParams) => {
      const response = await AxiosService.AxiosServiceHRM.put(
        `recruitment_request/${id}/status`,
        { status },
      );
      return response.data;
    },
  });
};
