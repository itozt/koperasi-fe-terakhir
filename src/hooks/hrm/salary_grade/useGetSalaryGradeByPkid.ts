import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetSalaryGradeByPkid = (pkid: string | number) => {
  return useQuery({
    queryKey: ['salaryGrade', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceHRM.get(
        `salary_grade/${pkid}`,
      );
      return data.data;
    },
    enabled: !!pkid,
  });
};
