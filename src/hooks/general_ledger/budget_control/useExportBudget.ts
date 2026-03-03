/**
 * useExportBudget - Export budget data to various formats
 */

import { useCallback } from 'react';
import { toast } from 'sonner';

// ============================================================================
// HOOK
// ============================================================================

export const useExportBudget = () => {
  const exportToCSV = useCallback(<T>(data: T[], filename: string) => {
    try {
      if (!data || data.length === 0) {
        toast.error('No data to export');
        return;
      }

      // Get headers from first object
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const headers = Object.keys(data[0] as any);

      // Convert data to CSV rows
      const rows = data.map(item =>
        headers.map(header => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const value = (item as any)[header];
          // Handle values that might contain commas or quotes
          if (
            typeof value === 'string' &&
            (value.includes(',') || value.includes('"'))
          ) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value ?? '';
        }),
      );

      // Combine headers and rows
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(',')),
      ].join('\n');

      // Create blob and download
      const blob = new Blob([csvContent], {
        type: 'text/csv;charset=utf-8;',
      });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);

      link.setAttribute('href', url);
      link.setAttribute('download', `${filename}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success('CSV exported successfully');
    } catch {
      // console.error('Export CSV error:', error);
      toast.error('Failed to export CSV');
    }
  }, []);

  const exportToExcel = useCallback(
    <T>(data: T[], filename: string) => {
      // For now, use CSV format (can be enhanced with xlsx library later)
      exportToCSV(data, filename);
      toast.info('Excel export uses CSV format for now');
    },
    [exportToCSV],
  );

  const exportToPDF = useCallback(<T>(_data: T[], _filename: string) => {
    // Placeholder for PDF export
    toast.info('PDF export will be implemented soon');
  }, []);

  return {
    exportToCSV,
    exportToExcel,
    exportToPDF,
  };
};
