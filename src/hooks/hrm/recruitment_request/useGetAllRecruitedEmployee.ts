import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export interface RecruitedEmployee {
  pkid: number;
  fullname: string;
  // add other fields as needed
}

export const useGetAllRecruitedEmployee = (
  recruitmentRequestId: number | string,
) => {
  return useQuery<RecruitedEmployee[], Error>({
    queryKey: ['recruitedEmployees', recruitmentRequestId],
    queryFn: async () => {
      const res = await AxiosService.AxiosServiceHRM.get(
        `recruitment_request/${recruitmentRequestId}/employees`,
      );
      return res.data;
    },
    enabled: !!recruitmentRequestId,
  });
};
