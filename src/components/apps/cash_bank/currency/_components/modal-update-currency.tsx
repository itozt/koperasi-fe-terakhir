import { Dialog, Transition } from '@headlessui/react';
import { Loader, X } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Swal from 'sweetalert2';

import { useGetCurrencyByPkid } from '@/hooks/cash_bank/currency/useGetCurrencyByPkid';
import { useUpdateCurrency } from '@/hooks/cash_bank/currency/useUpdateCurrency';

import { IRootState } from '@/store';

interface IModalUpdateCurrencyProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
}

interface IForm {
  code: string;
  name: string;
  symbol: string;
}

const ModalUpdateCurrency = ({
  modal,
  setModal,
  refetch,
}: IModalUpdateCurrencyProps) => {
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const {
    data: currencyData,
    isLoading,
    refetch: refetchDetail,
  } = useGetCurrencyByPkid(Number(pkid));
  const updateCurrency = useUpdateCurrency();

  const [isLoadingUpdate, setIsLoadingUpdate] = useState<boolean>(false);
  const [form, setForm] = useState<IForm>({
    code: '',
    name: '',
    symbol: '',
  });

  useEffect(() => {
    if (currencyData) {
      setForm({
        code: currencyData.code || '',
        name: currencyData.name || '',
        symbol: currencyData.symbol || '',
      });
    }
  }, [currencyData]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setModal(false);
      }
    };

    if (modal) {
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [modal, setModal]);

  useEffect(() => {
    if (pkid && modal && !isLoading) {
      refetchDetail();
    }
  }, [pkid, modal, isLoading, refetchDetail]);

  const handleOnChange = (value: string | null, name: string) => {
    setForm({ ...form, [name]: value as string });
  };

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    Swal.fire({
      title: 'Are you sure?',
      text: 'Make sure all data is correct',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Save it!',
      cancelButtonText: 'No, cancel!',
    }).then(async result => {
      if (result.isConfirmed) {
        try {
          setIsLoadingUpdate(true);
          await updateCurrency.mutateAsync({
            data: form,
            pkid: Number(pkid),
          });
          setIsLoadingUpdate(false);
          setModal(false);
          Swal.fire('Saved!', 'Your currency has been saved.', 'success').then(
            () => {
              refetch();
            },
          );
        } catch {
          setIsLoadingUpdate(false);
          await Swal.fire('Error!', 'Something went wrong', 'error');
        }
      }
    });
  };

  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={() => {}}>
        <div className='fixed inset-0' />
        <div
          className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'
          onClick={() => setModal(false)}
        >
          <form className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel
              className='my-8 w-full max-w-4xl overflow-hidden rounded-lg bg-white p-6 shadow-lg'
              onClick={e => e.stopPropagation()}
            >
              <div className='flex items-center justify-between border-b p-5 text-black'>
                <h5 className='text-lg font-bold'>Update Currency</h5>
                <button
                  onClick={() => setModal(false)}
                  className='text-gray-400 hover:text-gray-500'
                >
                  <X />
                </button>
              </div>
              <div className='p-5 text-black'>
                {isLoading ? (
                  <div>Loading...</div>
                ) : (
                  <div className='grid grid-cols-3 gap-4'>
                    <div>
                      <label htmlFor='code'>Currency Code</label>
                      <input
                        id='code'
                        type='text'
                        className='form-input'
                        onChange={e => handleOnChange(e.target.value, 'code')}
                        value={form.code}
                      />
                    </div>
                    <div>
                      <label htmlFor='name'>Currency Name</label>
                      <input
                        id='name'
                        type='text'
                        className='form-input'
                        onChange={e => handleOnChange(e.target.value, 'name')}
                        value={form.name}
                      />
                    </div>
                    <div>
                      <label htmlFor='symbol'>Currency Symbol</label>
                      <input
                        id='symbol'
                        type='text'
                        className='form-input'
                        onChange={e => handleOnChange(e.target.value, 'symbol')}
                        value={form.symbol}
                      />
                    </div>
                  </div>
                )}
              </div>
              <div className='flex justify-end p-5'>
                {isLoadingUpdate ? (
                  <button type='button' className='btn'>
                    <Loader /> Loading
                  </button>
                ) : (
                  <button
                    type='submit'
                    className='btn btn-primary'
                    onClick={handleSubmit}
                  >
                    Submit
                  </button>
                )}
              </div>
            </Dialog.Panel>
          </form>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ModalUpdateCurrency;
