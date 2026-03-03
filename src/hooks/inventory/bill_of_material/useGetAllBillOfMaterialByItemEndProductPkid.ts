import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllBillOfMaterialByItemEndProductPkid = (
  pkid: number | string,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['list BOM End Produc By Pkid : ', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceInventory.get(
        `bom/end-product/${pkid}`,
      );
      return data.data;
    },
    enabled: enabled,
  });
};
