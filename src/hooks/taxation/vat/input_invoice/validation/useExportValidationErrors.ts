import AxiosService from '@/services/axiosService';

/**
 * Export validation errors as CSV. Caller is responsible for handling the response blob.
 * Example usage:
 * const resp = await exportValidationErrors({ ids: [id] });
 */
export async function exportValidationErrors(params?: Record<string, unknown>) {
  const resp = await AxiosService.AxiosServiceTaxation.get(
    'tax/input-tax-invoice/errors/export',
    {
      params,
      responseType: 'blob',
    },
  );
  return resp;
}

export default exportValidationErrors;
