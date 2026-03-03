import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllSalaryGrade = () => {
  return useQuery({
    queryKey: ['listSalaryGrade'],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceHRM.get('salary_grade');
      return {
        data: response.data.data,
        headers: response.headers,
      };
    },
  });
};
