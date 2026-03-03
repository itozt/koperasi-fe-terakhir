import { useMutation, useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

// 1. Create today's presence records for all employees with a shift
export const useCreateTodaysShiftPresence = () => {
  return useMutation({
    mutationKey: ['createTodaysShiftPresence'],
    mutationFn: async () => {
      const { data } = await AxiosService.AxiosServiceHRM.post(
        'presence_white/create-todays-shift-presence',
        {},
      );
      return data;
    },
  });
};

// 2. Get today's presence records
export const useGetTodaysShiftPresence = () => {
  return useQuery({
    queryKey: ['todaysShiftPresence'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceHRM.get(
        'presence_white/todays-shift-presence',
      );
      return data;
    },
  });
};

// 3. Clock in
export const useClockInPresence = () => {
  return useMutation({
    mutationKey: ['clockInPresence'],
    mutationFn: async (pkid: number) => {
      const { data } = await AxiosService.AxiosServiceHRM.put(
        `presence_white/clock-in/${pkid}`,
        {},
      );
      return data;
    },
  });
};

// 4. Clock out
export const useClockOutPresence = () => {
  return useMutation({
    mutationKey: ['clockOutPresence'],
    mutationFn: async (pkid: number) => {
      const { data } = await AxiosService.AxiosServiceHRM.put(
        `presence_white/clock-out/${pkid}`,
        {},
      );
      return data;
    },
  });
};
