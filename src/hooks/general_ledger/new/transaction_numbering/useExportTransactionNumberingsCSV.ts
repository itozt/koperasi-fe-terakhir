import { useMutation, UseMutationResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

export function useExportTransactionNumberingsCSV(): UseMutationResult<
  void,
  Error,
  {
    include_deleted?: boolean;
    only_deleted?: boolean;
    only_suspended?: boolean;
    only_active?: boolean;
  }
> {
  return useMutation({
    mutationFn: async params => {
      const queryString = new URLSearchParams();

      if (params?.include_deleted !== undefined)
        queryString.append(
          'include_deleted',
          params.include_deleted.toString(),
        );
      if (params?.only_deleted !== undefined)
        queryString.append('only_deleted', params.only_deleted.toString());
      if (params?.only_suspended !== undefined)
        queryString.append('only_suspended', params.only_suspended.toString());
      if (params?.only_active !== undefined)
        queryString.append('only_active', params.only_active.toString());

      const url = `/transaction-numberings/export/csv${queryString.toString() ? `?${queryString.toString()}` : ''}`;

      const response = await api.generalLedger.getAxiosInstance().get(url, {
        responseType: 'blob',
      });

      const blob = new Blob([response.data], { type: 'text/csv' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `transaction-numberings-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    },
  });
}
