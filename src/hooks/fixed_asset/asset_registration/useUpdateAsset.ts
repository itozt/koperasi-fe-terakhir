import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import {
  AssetApiPayload,
  AssetProperty,
} from '@/helpers/utils/fixed_asset/asset_registration';
import AxiosService from '@/services/axiosService';
interface Update {
  pkid: number | string;
  data: AssetProperty | AssetApiPayload;
}
export const useUpdateAsset = () => {
  const { data: refreshToken } = useRefreshToken();
  return useMutation({
    mutationKey: ['updateAssetByPkid'],
    mutationFn: async ({ pkid, data }: Update) => {
      let token = Cookies.get('tenant_token');

      try {
        const response = await AxiosService.AxiosServiceFixedAsset.put(
          `asset/${pkid}`,
          data,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        return response.data;
      } catch (error: unknown) {
        // If 401 Unauthorized, try refreshing the token and retry the request
        const axiosError = error as AxiosError;
        if (axiosError.response?.status === 401) {
          await refreshToken();
          token = Cookies.get('tenant_token');

          const retryResponse = await AxiosService.AxiosServiceFixedAsset.put(
            `asset/${pkid}`,
            data,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          return retryResponse.data;
        }

        throw new Error('Error updating Asset');
      }
    },
  });
};
