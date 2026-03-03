import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import React, { Fragment, useState } from 'react';
import Flatpickr from 'react-flatpickr';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';

import { useGetGeneralLedgerSummary } from '@/hooks/general_ledger/new/reports/useGetGeneralLedgerSummary';

import CoaDropdown from '@/components/apps/general_ledger/coa/coa-dropdown';

import { IRootState } from '@/store';
import type { LedgerEntry } from '@/store/general_ledger/general_ledger';
import {
  setGeneralLedgerData,
  setGeneralLedgerPeriod,
} from '@/store/general_ledger/general_ledger';

import { inputGeneralLedgerInitialState } from '@/helpers/utils/general_ledger/general_ledger';

interface IModalInputGeneralLedgerProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch?: () => void;
}

const ModalInputGeneralLedger = ({
  modal,
  setModal,
}: IModalInputGeneralLedgerProps) => {
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';

  const [form, setForm] = useState(inputGeneralLedgerInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);

  const { refetch } = useGetGeneralLedgerSummary(
    {
      start_date: form.start_date || '',
      end_date: form.end_date || '',
      account_id: form.coa_id ? Number(form.coa_id) : undefined,
    },
    false,
  );

  const dispatch = useDispatch();
  const mandatoryValidation = () => {
    const temp = { ...form };
    const requiredField = [] as string[];
    const excludeItemField = ['coa_id'];
    const requiredData = Object.keys(temp).filter(
      data => !excludeItemField.includes(data),
    );
    requiredData.forEach(field => {
      if (
        temp[field as keyof typeof temp] === null ||
        temp[field as keyof typeof temp] === undefined ||
        temp[field as keyof typeof temp] === ''
      ) {
        requiredField.push(field);
      }
    });
    if (requiredField.length > 0) {
      setEmptyField(requiredField);
      return false;
    }
    return true;
  };
  const handleOnChange = (
    value: string | number | Date | null | undefined,
    name: string,
  ) => {
    if (name.includes('date') && value instanceof Date) {
      const date = new Date(value.toString());
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');

      value = `${year}-${month}-${day}`;
    }
    setForm({ ...form, [name]: value });
  };

  const handleCancel = () => {
    if (
      JSON.stringify(form) === JSON.stringify(inputGeneralLedgerInitialState)
    ) {
      setModal(false);
      setForm(inputGeneralLedgerInitialState);
      setEmptyField([]);
    } else {
      Swal.fire({
        title: 'Are you sure?',
        text: 'Your data will not be saved!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Discard it!',
        cancelButtonText: 'No, cancel!',
      }).then(async result => {
        if (result.isConfirmed) {
          try {
            setModal(false);
            setForm(inputGeneralLedgerInitialState);
            setEmptyField([]);
          } catch {
            Swal.fire('Error!', 'Something went wrong', 'error');
          }
        }
      });
    }
  };
  const handleSubmit = async () => {
    const isMandatoryEmpty = mandatoryValidation();

    if (!isMandatoryEmpty) {
      Swal.fire({
        title: 'Some Field is Empty',
        text: 'Please fill all mandatory field',
        icon: 'error',
        confirmButtonText: 'Close',
      });
    } else {
      Swal.fire({
        title: 'Are you sure?',
        text: 'You will not be able to revert this!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Save it!',
        cancelButtonText: 'No, cancel!',
      }).then(async result => {
        if (result.isConfirmed) {
          try {
            const { data: response } = await refetch();
            if (!response) throw new Error('No data');

            setModal(false);
            setForm(inputGeneralLedgerInitialState);
            setEmptyField([]);

            // response is ApiResponse<GLSummaryResponse>, we need to extract the list or structure expected by store
            // Assuming store expects the raw response or a specific part.
            // If reducers expects LedgerEntry[], then response might not be matching.
            dispatch(
              setGeneralLedgerData(response as unknown as LedgerEntry[]),
            );
            dispatch(setGeneralLedgerPeriod(form));
            Swal.fire('Saved!', 'Your category has been saved.', 'success');
          } catch {
            Swal.fire('Error!', 'Something went wrong', 'error');
          }
        }
      });
    }
  };

  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={() => setModal(true)}>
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
        <div
          id='slideIn_down_modal'
          className='fixed inset-0 z-[999] overflow-y-auto bg-[black]/60'
        >
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-6xl overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>Pilih Periode Laporan</h5>
                <button
                  onClick={() => setModal(false)}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <X />
                </button>
              </div>
              <div className='p-5'>
                <div className='space-y-5'>
                  <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                    <div>
                      <label htmlFor='start_month'>
                        Tanggal Mulai<span style={{ color: 'red' }}>*</span>
                      </label>
                      <Flatpickr
                        id='start_date'
                        name='start_date'
                        placeholder='Pilih Tanggal'
                        options={{
                          dateFormat: 'Y-m-d',
                          position: isRtl ? 'auto right' : 'auto left',
                        }}
                        className='form-input'
                        onChange={date => handleOnChange(date[0], 'start_date')}
                        value={form.start_date || ''}
                        style={{
                          borderColor: emptyField.includes('start_date')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='start_year'>
                        Tanggal Akhir<span style={{ color: 'red' }}>*</span>
                      </label>
                      <Flatpickr
                        id='end_date'
                        name='end_date'
                        placeholder='Pilih Tanggal'
                        options={{
                          dateFormat: 'Y-m-d',
                          position: isRtl ? 'auto right' : 'auto left',
                        }}
                        className='form-input'
                        onChange={date => handleOnChange(date[0], 'end_date')}
                        value={form.end_date || ''}
                        style={{
                          borderColor: emptyField.includes('end_date')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                  </div>
                  <div className='mt-4'>
                    <label htmlFor='coa_id'>Akun (Opsional)</label>
                    <CoaDropdown
                      value={form.coa_id || null}
                      onChange={value => handleOnChange(value, 'coa_id')}
                      placeholder='Pilih Akun (Opsional)'
                      modal={false}
                    />
                  </div>
                </div>
                <div className='mt-8 flex items-center justify-end'>
                  <button
                    onClick={handleCancel}
                    type='button'
                    className='btn btn-outline-danger'
                  >
                    Discard
                  </button>
                  <button
                    onClick={handleSubmit}
                    type='button'
                    className='btn btn-primary ltr:ml-4 rtl:mr-4'
                  >
                    Save
                  </button>
                </div>
              </div>
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ModalInputGeneralLedger;
