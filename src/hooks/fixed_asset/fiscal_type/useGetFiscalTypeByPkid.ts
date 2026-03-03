import { useQuery } from '@tanstack/react-query';

import { FiscalTypeProperty } from '@/helpers/utils/fixed_asset/fiscal_type';
import AxiosService from '@/services/axiosService';

export const useGetFiscalTypeByPkid = (
  pkid: number | string,
  enabled = true,
) => {
  return useQuery({
    queryKey: [pkid],
    queryFn: async (): Promise<FiscalTypeProperty> => {
      const { data } = await AxiosService.AxiosServiceFixedAsset.get(
        `fiscal_type/${pkid}`,
      );
      return data.data;
    },
    enabled: enabled,
  });
};
