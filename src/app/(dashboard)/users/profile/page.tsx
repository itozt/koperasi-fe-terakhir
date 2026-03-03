import { Metadata } from 'next';

import ComponentProfile from '@/components/apps/profile/component-profile';

export const metadata: Metadata = {
  title: 'Profile',
};

const Profile = () => {
  return <ComponentProfile />;
};

export default Profile;
