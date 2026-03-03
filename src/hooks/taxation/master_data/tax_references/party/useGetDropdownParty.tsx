import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export interface PartyDropdownItem {
  id: string;
  display_name?: string;
  legal_name?: string;
  npwp?: string;
  role_mask?: number;
}

export interface PartyDropdownResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: PartyDropdownItem[];
}

export const useGetDropdownParty = (params?: {
  keyword?: string;
  role?: 'customer' | 'vendor' | 'supplier' | 'employee';
  is_pkp?: boolean;
  limit?: number;
  includeDeleted?: boolean;
}) => {
  return useQuery({
    queryKey: ['dropdownParty', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/party/dropdown',
        { params },
      );
      return (data?.data || []) as PartyDropdownItem[];
    },
  });
};
