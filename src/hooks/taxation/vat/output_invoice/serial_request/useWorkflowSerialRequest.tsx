import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type {
  SerialRequest,
  SerialRequestApproveResult,
  SerialRequestDetailResponse,
} from './types';

export const useSubmitSerialRequest = () =>
  useMutation({
    mutationFn: async (id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/serial-request/submit',
        { id },
      );
      const res = data as SerialRequestDetailResponse;
      return res.data as SerialRequest;
    },
  });

export const useApproveSerialRequest = () =>
  useMutation({
    mutationFn: async (payload: {
      id: string;
      quantity_approved: number;
      generate_now?: boolean;
      chunk_size?: number;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/serial-request/approve',
        payload,
      );
      return data.data as SerialRequestApproveResult;
    },
  });

export const useRejectSerialRequest = () =>
  useMutation({
    mutationFn: async (payload: { id: string; reason: string }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/serial-request/reject',
        payload,
      );
      return data.data as SerialRequest;
    },
  });

export const useCancelSerialRequest = () =>
  useMutation({
    mutationFn: async (payload: { id: string; reason?: string }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/serial-request/cancel',
        payload,
      );
      return data.data as SerialRequest;
    },
  });
