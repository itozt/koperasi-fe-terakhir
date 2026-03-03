import { useMutation } from '@tanstack/react-query';
import type { AxiosError } from 'axios';

import AxiosService from '@/services/axiosService';

import type {
  InvoiceSerialNumberDetailResponse,
  InvoiceSerialNumberForm,
} from './types';

function isAxiosError(error: unknown): error is AxiosError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'isAxiosError' in error &&
    (error as AxiosError).isAxiosError === true
  );
}

export const useCreateInvoiceSerialNumber = (options?: {
  onError409?: (msg: string) => void;
  // ...other react-query options if needed
  onError?: (
    error: AxiosError<{ message?: string }>,
    variables: InvoiceSerialNumberForm,
    context: unknown,
  ) => unknown;
}) => {
  return useMutation({
    mutationFn: async (payload: InvoiceSerialNumberForm) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/invoice-serial-number',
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
          options.onError409(msg || 'Conflict creating serial number');
        }
      }
    },
  });
};
