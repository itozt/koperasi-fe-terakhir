'use client';

import Image from 'next/image';

import useProfileStore from '@/store/profile/useProfileStore';

function getInitials(name?: string) {
  if (!name) return '?';
  const parts = name.split(' ');
  return parts.length > 1
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : parts[0][0].toUpperCase();
}

const ProfilePartComponent = () => {
  const { profile } = useProfileStore();

  return (
    <section
      className='
      w-full max-w-md mx-auto
      bg-white rounded-2xl shadow-xl
      px-8 py-10
      flex flex-col items-center
      min-h-[480px]   // Biar proporsional
      relative
    '
    >
      {/* Foto profil */}
      <div className='relative mb-4'>
        {profile?.image_url ? (
          <Image
            src={profile.image_url}
            alt={
              profile.fullname
                ? `${profile.fullname} profile photo`
                : 'User profile image'
            }
            width={124}
            height={124}
            className='rounded-full border-4 border-primary/20 shadow-lg object-cover'
            priority
          />
        ) : (
          <div
            className='
            rounded-full w-[124px] h-[124px]
            flex items-center justify-center
            bg-primary/10 border-4 border-primary/20 shadow-lg
            text-4xl font-bold text-primary
            select-none
          '
          >
            {getInitials(profile?.fullname)}
          </div>
        )}
      </div>

      {/* Nama */}
      <h2 className='mt-2 font-extrabold text-2xl md:text-3xl text-neutral-900 text-center'>
        {profile?.fullname?.toUpperCase() || 'Unnamed User'}
      </h2>
      {/* Username */}
      <span className='mb-2 text-base text-neutral-500 font-medium text-center tracking-wide'>
        {profile?.username || '-'}
      </span>

      {/* Divider */}
      <hr className='my-6 w-1/2 border-t border-neutral-200' />

      {/* Email */}
      <div className='flex flex-col items-center gap-2 mb-4'>
        <span className='text-sm text-neutral-500 font-semibold tracking-wide'>
          Email
        </span>
        <span className='text-lg font-bold text-neutral-800 text-center'>
          {profile?.email || (
            <span className='italic text-neutral-400'>No email</span>
          )}
        </span>
      </div>

      {/* (Optional) Role/Dept/Quick Info */}
      <div className='mt-2'>
        <span className='inline-block bg-primary/10 text-primary px-4 py-1 rounded-full text-xs font-semibold'>
          SUPER ADMIN
        </span>
      </div>

      {/* (Optional) Action Button */}
      {/* <button className="mt-8 px-5 py-2 rounded-xl bg-primary text-white font-medium shadow-md hover:bg-primary/90 transition">
        Edit Profile
      </button> */}
    </section>
  );
};

export default ProfilePartComponent;
