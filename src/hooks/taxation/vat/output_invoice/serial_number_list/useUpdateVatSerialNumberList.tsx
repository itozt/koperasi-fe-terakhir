function isAxiosError(error: unknown): error is AxiosError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'isAxiosError' in error &&
    (error as AxiosError).isAxiosError === true
  );
}
import { useMutation } from '@tanstack/react-query';
import type { AxiosError } from 'axios';

import AxiosService from '@/services/axiosService';

import type {
  InvoiceSerialNumberDetailResponse,
  InvoiceSerialNumberForm,
} from './types';

export const useUpdateInvoiceSerialNumber = (options?: {
  onError409?: (msg: string) => void;
  // ...other react-query options if needed
  onError?: (
    error: AxiosError<{ message?: string }>,
    variables: { id: string; payload: Partial<InvoiceSerialNumberForm> },
    context: unknown,
  ) => unknown;
}) => {
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<InvoiceSerialNumberForm>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `/tax/invoice-serial-number/${id}`,
        payload,
      );
      // Backend returns BaseServiceResponse<InvoiceSerialNumberEntity>
      return data as InvoiceSerialNumberDetailResponse;
    },
    onError: error => {
      if (isAxiosError(error)) {
        const status = error?.response?.status;
        const data = error?.response?.data as { message?: string } | undefined;
        const msg = data?.message || error?.message;
        if (status === 409 && options?.onError409) {
          options.onError409(msg || 'Conflict updating serial number');
        }
      }
    },
  });
};
