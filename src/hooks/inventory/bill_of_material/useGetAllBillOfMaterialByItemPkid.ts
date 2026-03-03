import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllBillOfMaterialByItemPkid = (
  pkid: number | string,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['list BOM By Pkid : ', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceInventory.get(
        `bom/item-end-product/${pkid}`,
      );
      return data.data;
    },
    enabled: enabled,
  });
};
