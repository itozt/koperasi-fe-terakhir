'use client';

import { Dialog, Transition } from '@headlessui/react';
import { Loader2, X } from 'lucide-react';
import React, { Fragment, useState } from 'react';
import Swal from 'sweetalert2';

import { useRunPeriodicDepreciation } from '@/hooks/fixed_asset/asset_depreciation/useRunPeriodicDepreciation';

interface ModalRunDepreciationProps {
  modal: boolean;
  setModal: (open: boolean) => void;
  onSuccess: () => void;
}

const ModalRunDepreciation: React.FC<ModalRunDepreciationProps> = ({
  modal,
  setModal,
  onSuccess,
}) => {
  const { mutateAsync: runDepreciation } = useRunPeriodicDepreciation();
  const [isLoading, setIsLoading] = useState(false);

  const handleRun = async () => {
    try {
      setIsLoading(true);
      await runDepreciation();
      setIsLoading(false);
      setModal(false);

      Swal.fire({
        title: 'Success!',
        text: 'Periodic depreciation has been processed successfully.',
        icon: 'success',
        confirmButtonText: 'OK',
      }).then(() => {
        onSuccess();
      });
    } catch (error: unknown) {
      setIsLoading(false);
      const err = error as { response?: { data?: { message?: string } } };
      Swal.fire({
        title: 'Error!',
        text: err?.response?.data?.message || 'Failed to run depreciation.',
        icon: 'error',
        confirmButtonText: 'Close',
      });
    }
  };

  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={() => setModal(false)}>
        <Transition.Child
          as={Fragment}
          enter='ease-out duration-300'
          enterFrom='opacity-0'
          enterTo='opacity-100'
          leave='ease-in duration-200'
          leaveFrom='opacity-100'
          leaveTo='opacity-0'
        >
          <div className='fixed inset-0' />
        </Transition.Child>
        <div className='fixed inset-0 z-[999] overflow-y-auto bg-[black]/60'>
          <div className='flex min-h-screen items-center justify-center px-4'>
            <Transition.Child
              as={Fragment}
              enter='ease-out duration-300'
              enterFrom='opacity-0 scale-95'
              enterTo='opacity-100 scale-100'
              leave='ease-in duration-200'
              leaveFrom='opacity-100 scale-100'
              leaveTo='opacity-0 scale-95'
            >
              <Dialog.Panel className='panel animate__animated animate__fadeInUp dark:text-white-dark my-8 w-full max-w-lg overflow-hidden rounded-lg border-0 p-0 text-font-teks-tebal'>
                <div className='flex items-center justify-between bg-panel px-5 py-3'>
                  <h5 className='text-lg font-bold'>
                    Lakukan Penyusutan Berkala
                  </h5>
                  <button
                    onClick={() => setModal(false)}
                    type='button'
                    className='text-white-dark hover:text-dark'
                  >
                    <X />
                  </button>
                </div>
                <div className='p-5'>
                  <p className='text-stone-600 dark:text-stone-400'>
                    Aksi ini akan menghitung dan mencatat jurnal penyusutan
                    untuk semua aset aktif pada periode saat ini. Apakah Anda
                    yakin ingin melanjutkan?
                  </p>

                  <div className='mt-8 flex justify-end gap-3'>
                    <button
                      type='button'
                      className='kop-btn kop-btn-danger'
                      onClick={() => setModal(false)}
                      disabled={isLoading}
                    >
                      Cancel
                    </button>
                    <button
                      type='button'
                      className='kop-btn kop-btn-primary'
                      onClick={handleRun}
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                          Processing...
                        </>
                      ) : (
                        'Run Process'
                      )}
                    </button>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ModalRunDepreciation;
