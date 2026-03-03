import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export interface AssetRevaluationProperty {
  title: string;
  revaluation_amount: number;
  revaluation_date: string;
  revaluation_year: number;
  description?: string;
  asset_id: number;
  status?: string;
}

export const useCreateAssetRevaluation = () => {
  return useMutation({
    mutationKey: ['createAssetRevaluation'],
    mutationFn: async (data: AssetRevaluationProperty) => {
      const response = await AxiosService.AxiosServiceFixedAsset.post(
        'asset_revaluation',
        data,
      );
      return response.data;
    },
  });
};
