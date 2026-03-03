export * from '@/hooks/taxation/master_data/tax_references/party/useGetDropdownParty';
import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export interface PartyDropdownItem {
  id: string;
  name?: string;
  party_type_id?: string;
}
export const useGetDropdownParty = (params?: { search?: string }) => {
  return useQuery({
    queryKey: ['dropdownParty', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/parties/dropdown',
        { params: params?.search ? { search: params.search } : {} },
      );
      return (data?.data || []) as PartyDropdownItem[];
    },
  });
};
