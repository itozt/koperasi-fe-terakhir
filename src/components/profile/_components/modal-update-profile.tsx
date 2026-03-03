'use client';

import { Dialog, Transition } from '@headlessui/react';
import Image from 'next/image';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import Swal from 'sweetalert2';

import { useGetMe } from '@/hooks/auth/useGetMe';
import {
  UpdateProfilePayload,
  useUpdateProfile,
} from '@/hooks/auth/useUpdateProfile';

import useProfileStore from '@/store/profile/useProfileStore';

interface ModalUpdateProfileProps {
  open: boolean;
  onClose: () => void;
  onUpdated?: () => void;
}

const ModalUpdateProfile: React.FC<ModalUpdateProfileProps> = ({
  open,
  onClose,
  onUpdated,
}) => {
  const { profile, setProfile } = useProfileStore();
  const { data: userData, refetch } = useGetMe();

  // State for the original data to compare changes
  const [original, setOriginal] = useState<UpdateProfilePayload>({
    fullname: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    image: null,
  });

  // Editable form state - can be blank if not changed
  const [form, setForm] = useState<UpdateProfilePayload>({
    fullname: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    image: null,
  });

  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const { mutateAsync: updateProfile, status: mutationStatus } =
    useUpdateProfile();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync form placeholders with user profile on open
  useEffect(() => {
    const user = userData || profile;
    if (user) {
      setOriginal({
        fullname: user.fullname ?? '',
        username: user.username ?? '',
        email: user.email ?? '',
        password: '',
        confirmPassword: '',
        image: null,
      });
      setForm({
        fullname: '',
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        image: null,
      });
      setPreviewImage(user.image_url ?? '/assets/images/user-profile.jpeg');
    }
  }, [userData, profile, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, files } = e.target;
    if (type === 'file' && files && files.length > 0) {
      setForm(prev => ({ ...prev, image: files[0] }));
      setPreviewImage(URL.createObjectURL(files[0]));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const submitFormToast = (type: 'success' | 'error', message: string) => {
    const toast = Swal.mixin({
      toast: true,
      position: 'top',
      showConfirmButton: false,
      timer: 3000,
    });
    toast.fire({
      icon: type,
      title: message,
      padding: '10px 20px',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Password validation if either password or confirmPassword is filled
    if (
      (form.password || form.confirmPassword) &&
      form.password !== form.confirmPassword
    ) {
      submitFormToast('error', 'Password and Confirm Password do not match');
      return;
    }

    // Build only changed fields
    const dataToSend: UpdateProfilePayload = {};
    if (form.fullname && form.fullname !== original.fullname) {
      dataToSend.fullname = form.fullname;
    }
    if (form.username && form.username !== original.username) {
      dataToSend.username = form.username;
    }
    if (form.email && form.email !== original.email) {
      dataToSend.email = form.email;
    }
    // Only send password if it's filled (and confirmPassword)
    if (form.password) {
      dataToSend.password = form.password;
      dataToSend.confirmPassword = form.confirmPassword;
    }
    if (form.image) {
      dataToSend.image = form.image;
    }

    if (
      Object.keys(dataToSend).length === 0 ||
      (Object.keys(dataToSend).length === 1 && dataToSend.confirmPassword)
    ) {
      submitFormToast('error', 'No changes detected');
      return;
    }

    try {
      await updateProfile(dataToSend);

      // Refetch user data and update store
      const { data: newUser } = await refetch();
      if (newUser) setProfile(newUser);

      submitFormToast('success', 'Profile updated successfully');
      if (onUpdated) onUpdated();
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === 'string'
            ? err
            : 'Failed to update profile';
      submitFormToast('error', msg);
    }
  };

  const isLoading = mutationStatus === 'pending';

  return (
    <Transition appear show={open} as={Fragment}>
      <Dialog as='div' open={open} onClose={onClose} className='relative z-50'>
        <Transition.Child
          as={Fragment}
          enter='ease-out duration-300'
          enterFrom='opacity-0'
          enterTo='opacity-100'
          leave='ease-in duration-200'
          leaveFrom='opacity-100'
          leaveTo='opacity-0'
        >
          <div className='fixed inset-0 bg-black/40' />
        </Transition.Child>
        <div className='fixed inset-0 overflow-y-auto'>
          <div className='flex min-h-full items-center justify-center p-4'>
            <Dialog.Panel className='w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl'>
              <Dialog.Title className='text-xl font-semibold mb-4'>
                Update Profile
              </Dialog.Title>
              <form
                className='space-y-4'
                onSubmit={handleSubmit}
                autoComplete='off'
              >
                <div className='flex flex-col items-center gap-3'>
                  <div className='relative'>
                    <Image
                      src={previewImage || '/assets/images/user-profile.jpeg'}
                      alt='Profile'
                      width={100}
                      height={100}
                      className='rounded-full border-4 border-primary/10 shadow-lg object-cover'
                    />
                    <button
                      type='button'
                      className='absolute bottom-0 right-0 bg-primary text-white rounded-full px-2 py-1 text-xs'
                      onClick={() => fileInputRef.current?.click()}
                      tabIndex={-1}
                    >
                      Change
                    </button>
                    <input
                      ref={fileInputRef}
                      type='file'
                      accept='image/*'
                      className='hidden'
                      onChange={handleChange}
                      name='image'
                    />
                  </div>
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>
                    Full Name
                  </label>
                  <input
                    type='text'
                    name='fullname'
                    className='form-input w-full'
                    value={form.fullname}
                    onChange={handleChange}
                    placeholder={original.fullname || 'Full Name'}
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>
                    Username
                  </label>
                  <input
                    type='text'
                    name='username'
                    className='form-input w-full'
                    value={form.username}
                    onChange={handleChange}
                    placeholder={original.username || 'Username'}
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>
                    Email
                  </label>
                  <input
                    type='email'
                    name='email'
                    className='form-input w-full'
                    value={form.email}
                    onChange={handleChange}
                    placeholder={original.email || 'Email'}
                  />
                </div>
                <div className='grid grid-cols-2 gap-3'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-1'>
                      Password
                    </label>
                    <input
                      type='password'
                      name='password'
                      className='form-input w-full'
                      value={form.password}
                      onChange={handleChange}
                      autoComplete='new-password'
                      placeholder='Password'
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-1'>
                      Confirm Password
                    </label>
                    <input
                      type='password'
                      name='confirmPassword'
                      className='form-input w-full'
                      value={form.confirmPassword}
                      onChange={handleChange}
                      autoComplete='new-password'
                      placeholder='Confirm Password'
                    />
                  </div>
                </div>
                <div className='flex justify-end gap-2 mt-6'>
                  <button
                    type='button'
                    className='btn btn-outline-secondary'
                    onClick={onClose}
                    disabled={isLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type='submit'
                    className='btn btn-primary'
                    disabled={isLoading}
                  >
                    {isLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ModalUpdateProfile;
