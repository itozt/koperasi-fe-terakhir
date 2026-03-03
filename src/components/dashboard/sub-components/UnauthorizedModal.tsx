'use client';
import { Dialog, Transition } from '@headlessui/react';
import React, { Fragment } from 'react';

import { getTranslation } from '@/lib/lang/i18n';

interface IModalNewPurchaseDownPaymentInvoiceProps {
  modal: boolean;
}

const UnauthorizedModal = ({
  modal,
}: IModalNewPurchaseDownPaymentInvoiceProps) => {
  const handleClose = () => {
    window.location.href = 'https://portal.erplabiim.com';
  };

  const { t } = getTranslation();
  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={handleClose}>
        <div className='fixed inset-0' />
        <div className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'>
          <form className='flex min-h-screen items-center justify-center px-4'>
            <Dialog.Panel className='my-8 w-full max-w-4xl overflow-hidden rounded-lg bg-white p-6 shadow-lg'>
              <div className='flex items-center justify-start  border-b py-3 text-black'>
                <h5 className='text-xl font-bold'> {t('session_expired')} </h5>
              </div>
              <div className='py-3 text-lg'>
                <p> {t('expired_login')} </p>
              </div>
              <div className='flex w-full justify-end'>
                {' '}
                <button
                  type='button'
                  className='btn btn-primary'
                  onClick={handleClose}
                >
                  OK
                </button>
              </div>
            </Dialog.Panel>
          </form>
        </div>
      </Dialog>
    </Transition>
  );
};

export default UnauthorizedModal;
