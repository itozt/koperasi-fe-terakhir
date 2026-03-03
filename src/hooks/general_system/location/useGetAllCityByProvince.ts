import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllCityByProvince = (
  pkid: number | string,
  enabled = true,
) => {
  const isValidPkid =
    pkid !== null &&
    pkid !== undefined &&
    pkid !== 0 &&
    !Number.isNaN(Number(pkid));

  return useQuery({
    queryKey: [pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceGeneralSystem.get(
        `regionIndonesia/provinces/${pkid}/cities`,
      );
      return data.data;
    },
    enabled: enabled && isValidPkid,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
