import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

const PPH_FINAL_CODE = 'PPH_FINAL';

interface TaxTypeMinimal {
  id: string;
  code: string;
  name?: string;
}

interface ApiEnvelope<T> {
  isSuccess?: boolean;
  data?: T;
  message?: string;
}

interface SearchResultPayload {
  data?: TaxTypeMinimal[];
  totalCount?: number;
  page?: number;
  pageSize?: number;
  totalPages?: number;
}

export const useGetPphFinalId = () => {
  return useQuery<string | null>({
    queryKey: ['PPH_FINAL_TAX_TYPE_ID'],
    queryFn: async () => {
      const { data: raw } = await AxiosService.AxiosServiceTaxation.get<
        ApiEnvelope<SearchResultPayload | TaxTypeMinimal[]>
      >('/master/tax-type/search', {
        params: {
          code: PPH_FINAL_CODE,
          page: 1,
          pageSize: 1,
        },
      });

      const payload = raw?.data as
        | SearchResultPayload
        | TaxTypeMinimal[]
        | undefined;
      let list: TaxTypeMinimal[] | undefined;
      if (Array.isArray(payload)) list = payload as TaxTypeMinimal[];
      else if (
        payload &&
        Array.isArray((payload as SearchResultPayload).data)
      ) {
        list = (payload as SearchResultPayload).data as TaxTypeMinimal[];
      }
      return list?.[0]?.id || null;
    },
    // Provide a placeholder so components can rely on defined data while first fetch runs
    placeholderData: null,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
};

export default useGetPphFinalId;
