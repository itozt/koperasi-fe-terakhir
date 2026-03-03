import { useGetOutputInvoiceById } from '../draft/useGetOutputInvoiceById';

export const useGetInvoiceDetail = (id: string | undefined) =>
  // include relation data when fetching detail; hook expects a boolean flag
  useGetOutputInvoiceById(id, true);
