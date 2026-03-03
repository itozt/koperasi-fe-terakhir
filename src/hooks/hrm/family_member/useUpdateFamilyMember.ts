import { useMutation } from '@tanstack/react-query';

import { FamilyMemberProperty } from '@/helpers/utils/hrm/familymember';
import AxiosService from '@/services/axiosService';

type FamilyMemberUpdate = Omit<FamilyMemberProperty, 'pkid' | 'code'>;

interface Update {
  pkid: string | number;
  data: FamilyMemberUpdate;
}

export const useUpdateFamilyMember = () => {
  return useMutation({
    mutationKey: ['updateFamilyMember'],
    mutationFn: async ({ pkid, data }: Update) => {
      try {
        const response = await AxiosService.AxiosServiceHRM.put(
          'family_member/' + pkid,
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
