import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { MassUpdateDraftResult, SerialRequestForm } from './types';

type MassUpdateItem = Partial<
  Pick<
    SerialRequestForm,
    'year' | 'quantity_requested' | 'strategy' | 'prefix' | 'notes'
  >
> & { id: string };

export const useMassUpdateDraftSerialRequests = () =>
  useMutation({
    mutationFn: async (items: MassUpdateItem[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/serial-request/mass-update',
        items,
      );
      return data.data as MassUpdateDraftResult;
    },
  });
