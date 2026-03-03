import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useSoftDeleteSerialRequest = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `/tax/serial-request/soft/${id}`,
      );
      return data;
    },
  });
};

export const useHardDeleteSerialRequest = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `/tax/serial-request/hard/${id}`,
      );
      return data;
    },
  });
};

export const useRestoreSerialRequest = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        `/tax/serial-request/restore/${id}`,
      );
      return data;
    },
  });
};
