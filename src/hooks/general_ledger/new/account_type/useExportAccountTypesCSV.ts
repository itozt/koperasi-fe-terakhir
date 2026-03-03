/**
 * useExportAccountTypesCSV
 * Mutation hook for exporting account types to CSV
 */

import { useMutation, UseMutationResult } from '@tanstack/react-query';

import { api } from '@/lib/api/client';

/**
 * Export account types to CSV file
 * Triggers a browser download of the CSV file
 *
 * @returns TanStack Mutation result
 *
 * @example
 * ```tsx
 * const { mutate, isPending } = useExportAccountTypesCSV();
 *
 * const handleExport = () => {
 *   mutate(undefined, {
 *     onSuccess: () => {
 *       console.log('CSV export started');
 *     },
 *     onError: (error) => {
 *       console.error('Export failed:', error);
 *     }
 *   });
 * };
 * ```
 */
export function useExportAccountTypesCSV(): UseMutationResult<
  void,
  Error,
  void
> {
  return useMutation({
    mutationFn: async () => {
      const response = await api.generalLedger
        .getAxiosInstance()
        .get('/accounttype/export/csv', {
          responseType: 'blob',
        });

      // Create a download link and trigger download
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `account-types-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    },
  });
}
