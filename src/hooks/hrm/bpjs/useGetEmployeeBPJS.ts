import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetEmployeeBPJS = (employeePkid: string | number) => {
  return useQuery({
    queryKey: ['employeeBPJS', employeePkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceHRM.get(
        `/bpjs/employee/${employeePkid}`,
      );
      return data.data;
    },
    enabled: !!employeePkid,
  });
};
