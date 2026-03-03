import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetSalarySlipBlueByPkid = (pkid: number) => {
  return useQuery({
    queryKey: ['salarySlipBlue', pkid],
    queryFn: async () => {
      const { data, headers } = await AxiosService.AxiosServiceHRM.get(
        `salary_slip/${pkid}`,
      );
      return { data: data.data, headers };
    },
    enabled: !!pkid,
  });
};
