import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

import { PaginatedResponse } from '@/types/api/core';

interface AssetDepreciationInfo {
  id: number;
  year: number;
  monthly_depreciation: number;
  annual_depreciation: number;
  accumulated_depreciation: number;
  book_value: number;
  asset_id: number;
  asset?: {
    id: number;
    name: string;
    code_of_asset: string;
    type_of_asset: string;
    price: number;
    quantity: number;
    total_price: number;
    status: string;
    supplier: string;
    description: string;
  };
}

export const useGetAllAssetDepreciation = (
  page: number,
  pageSize: number,
  search: string,
  sortBy?: string,
  sortOrder?: 'asc' | 'desc',
) => {
  return useQuery({
    queryKey: ['asset-depreciation', page, pageSize, search, sortBy, sortOrder],
    queryFn: async () => {
      const response = await api.fixedAsset.raw<
        PaginatedResponse<AssetDepreciationInfo>
      >({
        url: '/asset_depreciation',
        method: 'GET',
        params: {
          page,
          per_page: pageSize,
          search,
          sort_by: sortBy,
          sort_order: sortOrder,
        },
      });
      return response.data;
    },
  });
};
