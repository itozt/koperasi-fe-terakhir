import { useMutation } from '@tanstack/react-query';

import { getTenantToken } from '@/lib/auth-utils';

import AxiosService from '@/services/axiosService';

interface UpdateProfilePayload {
  username?: string;
  email?: string;
  fullname?: string;
  password?: string;
  confirmPassword?: string;
  image?: File | null;
}

export const useUpdateProfile = () => {
  return useMutation({
    mutationFn: async (payload: UpdateProfilePayload) => {
      const token = getTenantToken();

      const formData = new FormData();
      if (payload.username) formData.append('username', payload.username);
      if (payload.email) formData.append('email', payload.email);
      if (payload.fullname) formData.append('fullname', payload.fullname);
      if (payload.password) formData.append('password', payload.password);
      if (payload.confirmPassword)
        formData.append('confirmPassword', payload.confirmPassword);
      if (payload.image) formData.append('image', payload.image);

      const response = await AxiosService.AxiosServiceUserManagement.put(
        '/personal/update',
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        },
      );

      return response.data;
    },
  });
};

export type { UpdateProfilePayload };
