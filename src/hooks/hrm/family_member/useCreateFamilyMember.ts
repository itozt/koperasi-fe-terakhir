import { useMutation } from '@tanstack/react-query';

import { FamilyMemberProperty } from '@/helpers/utils/hrm/familymember';
import AxiosService from '@/services/axiosService';

type FamilyMemberCreate = Omit<FamilyMemberProperty, 'pkid' | 'code'>;

export const useCreateFamilyMember = () => {
  return useMutation({
    mutationKey: ['createFamilyMember'],
    mutationFn: async (data: FamilyMemberCreate) => {
      try {
        const response = await AxiosService.AxiosServiceHRM.post(
          'family_member',
          data,
        );
        return response.data;
      } catch {
        // Console log error
        throw new Error('Error creating employee: ');
      }
    },
  });
};
