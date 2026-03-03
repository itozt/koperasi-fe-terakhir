import { useMutation } from '@tanstack/react-query';

import { LogInProperty } from '@/helpers/utils/auth/log_in';
import AxiosService from '@/services/axiosService';

export const useLogIn = () => {
  return useMutation({
    mutationKey: ['logIn'],
    mutationFn: async (data: LogInProperty) => {
      const response = await AxiosService.AxiosServiceUserManagement.post(
        'auth/log_in',
        data,
      );
      return response.data;
    },
  });
};
