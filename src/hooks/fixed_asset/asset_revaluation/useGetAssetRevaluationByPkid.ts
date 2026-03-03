import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAssetRevaluationByPkid = (
  pkid: number | string,
  enabledOrOptions: boolean | { enabled?: boolean } = true,
) => {
  const enabled =
    typeof enabledOrOptions === 'boolean'
      ? enabledOrOptions
      : (enabledOrOptions?.enabled ?? true);

  return useQuery({
    queryKey: [pkid],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceFixedAsset.get(
        `asset_revaluation/${pkid}`,
      );
      return data.data;
    },
    enabled: enabled,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });
};
