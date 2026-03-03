import { useQuery } from '@tanstack/react-query';

// DEPRECATED: Backend refresh endpoint removed. This hook is a no-op and always disabled.
export const useRefreshPresenceBlueData = () => {
  return useQuery({
    queryKey: ['refreshPresenceBlueData'],
    queryFn: async () => null,
    enabled: false,
  });
};
