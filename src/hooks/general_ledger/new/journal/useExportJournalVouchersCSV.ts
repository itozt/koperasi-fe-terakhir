/**
 * useExportJournalVouchersCSV
 */

import { useMutation, UseMutationResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

export function useExportJournalVouchersCSV(): UseMutationResult<
  void,
  Error,
  {
    status?: string;
    trans_date_from?: string;
    trans_date_to?: string;
    include_deleted?: boolean;
    only_deleted?: boolean;
    format?: 'download' | 'raw';
  }
> {
  return useMutation({
    mutationFn: async params => {
      const queryString = new URLSearchParams();

      if (params?.status) queryString.append('status', params.status);
      if (params?.trans_date_from)
        queryString.append('trans_date_from', params.trans_date_from);
      if (params?.trans_date_to)
        queryString.append('trans_date_to', params.trans_date_to);
      if (params?.include_deleted !== undefined)
        queryString.append(
          'include_deleted',
          params.include_deleted.toString(),
        );
      if (params?.only_deleted !== undefined)
        queryString.append('only_deleted', params.only_deleted.toString());

      if (params?.format) queryString.append('format', params.format);
      else queryString.append('format', 'download'); // Default to download

      const url = `/gl-journal-vouchers/export/csv${queryString.toString() ? `?${queryString.toString()}` : ''}`;

      const response = await api.generalLedger.getAxiosInstance().get(url, {
        responseType: 'blob',
      });

      const blob = new Blob([response.data], { type: 'text/csv' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `journal-vouchers-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    },
  });
}
