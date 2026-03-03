import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

type DropdownItem = {
  id: string;
  request_code: string;
  year: number;
  status: string;
};

export interface UseSerialRequestDropdownParams {
  includeDeleted?: boolean;
  status?: string;
  year?: number;
}

export const useSerialRequestDropdown = (
  params?: UseSerialRequestDropdownParams,
) => {
  const queryKey = ['serial-requests', 'dropdown', params];
  return useQuery({
    queryKey,
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/tax/serial-request/dropdown',
        { params },
      );
      return (data?.data ?? []) as DropdownItem[];
    },
  });
};
