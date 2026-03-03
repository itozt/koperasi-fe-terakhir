import { useMutation } from '@tanstack/react-query';
import axios from 'axios';

export const useToggleBPJSStatus = () => {
  return useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string;
      status: 'Active' | 'Inactive';
    }) => {
      const res = await axios.put(`/bpjs/toggle-status/${id}`, { status });
      return res.data;
    },
  });
};
