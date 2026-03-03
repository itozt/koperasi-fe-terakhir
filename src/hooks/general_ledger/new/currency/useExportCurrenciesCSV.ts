/**
 * useExportCurrenciesCSV
 * Mutation hook for exporting currencies to CSV
 */

import { useMutation, UseMutationResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

/**
 * Export currencies to CSV file
 */
export function useExportCurrenciesCSV(): UseMutationResult<
  void,
  Error,
  { include_deleted?: boolean; only_deleted?: boolean }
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

      const url = `/currency/export/csv${queryString.toString() ? `?${queryString.toString()}` : ''}`;

      const response = await api.generalLedger.getAxiosInstance().get(url, {
        responseType: 'blob',
      });

      // Create a download link and trigger download
      const blob = new Blob([response.data], { type: 'text/csv' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `currencies-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    },
  });
}
