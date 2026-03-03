import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGetAllPresenceWhiteData = () => {
  return useMutation({
    mutationKey: ['getAllPresenceData'],
    mutationFn: async () => {
      const response = await AxiosService.AxiosServiceHRM.get('presence_white');
      return response.data;
    },
  });
};

export const useGetTodaysPresenceWhiteData = () => {
  return useMutation({
    mutationKey: ['getTodaysPresenceData'],
    mutationFn: async () => {
      const response = await AxiosService.AxiosServiceHRM.get(
        'presence_white/todays',
      );
      return response.data;
    },
  });
};
