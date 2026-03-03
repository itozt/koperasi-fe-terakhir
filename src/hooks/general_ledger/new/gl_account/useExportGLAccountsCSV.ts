import { useMutation, UseMutationResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

export function useExportGLAccountsCSV(): UseMutationResult<
  void,
  Error,
  {
    account_type_id?: string;
    only_suspended?: boolean;
    only_deleted?: boolean;
    include_deleted?: boolean;
  }
> {
  return useMutation({
    mutationFn: async params => {
      const queryString = new URLSearchParams();

      if (params?.account_type_id)
        queryString.append('account_type_id', params.account_type_id);
      if (params?.only_suspended !== undefined)
        queryString.append('only_suspended', params.only_suspended.toString());
      if (params?.only_deleted !== undefined)
        queryString.append('only_deleted', params.only_deleted.toString());
      if (params?.include_deleted !== undefined)
        queryString.append(
          'include_deleted',
          params.include_deleted.toString(),
        );

      const url = `/gl-accounts/export/csv${queryString.toString() ? `?${queryString.toString()}` : ''}`;

      const response = await api.generalLedger.getAxiosInstance().get(url, {
        responseType: 'blob',
      });

      const blob = new Blob([response.data], { type: 'text/csv' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `gl-accounts-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    },
  });
}
