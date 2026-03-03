import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAssetDisposalByPkid = (
  pkid: number | string,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['assetDisposal', pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceFixedAsset.get(
        `asset_disposal/${pkid}`,
      );
      return data.data;
    },
    enabled: enabled && !!pkid,
    staleTime: 0,
  });
};
