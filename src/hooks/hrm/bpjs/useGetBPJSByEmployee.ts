import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetBPJSByEmployee = (employeePkid: string | number) => {
  return useQuery({
    queryKey: ['bpjsByEmployee', employeePkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceHRM.get(
        `bpjs/by-employee/${employeePkid}`,
      );
      return data.data;
    },
    enabled: !!employeePkid,
  });
};
