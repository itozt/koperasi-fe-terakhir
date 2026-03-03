import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import React, { Fragment, useState } from 'react';
import Flatpickr from 'react-flatpickr';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';

import { useGetBalanceSheet } from '@/hooks/general_ledger/new/reports/useGetBalanceSheet';

import { IRootState } from '@/store';
import {
  BalanceSheetData,
  setBalanceSheetData,
} from '@/store/general_ledger/balance_sheet';

import { inputBalanceSheetReportInitialState } from '@/helpers/utils/general_ledger/balanceSheetReport';
interface IModalInputBalanceSheetProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch?: () => void;
}

const ModalInputBalanceSheet = ({
  modal,
  setModal,
}: IModalInputBalanceSheetProps) => {
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const [form, setForm] = useState(inputBalanceSheetReportInitialState);
  const { refetch } = useGetBalanceSheet(
    {
      as_of_date: form.as_of_date ? String(form.as_of_date) : '',
    },
    false,
  );
  const [emptyField, setEmptyField] = useState([] as string[]);
  const dispatch = useDispatch();
  const mandatoryValidation = () => {
    // ... validation logic ...
    const temp = { ...form };
    const requiredField = [] as string[];
    const excludeItemField = [] as string[]; // No optional fields
    const requiredData = Object.keys(temp).filter(
      data => !excludeItemField.includes(data),
    );
    requiredData.forEach(field => {
      const value = temp[field as keyof typeof temp];
      if (
        value === null ||
        value === undefined ||
        (typeof value === 'string' && value === '')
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
      JSON.stringify(form) ===
      JSON.stringify(inputBalanceSheetReportInitialState)
    ) {
      setModal(false);
      setForm(inputBalanceSheetReportInitialState);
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
            setForm(inputBalanceSheetReportInitialState);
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
            setForm(inputBalanceSheetReportInitialState);
            setEmptyField([]);
            const typedResponse = response as unknown as BalanceSheetData;
            typedResponse.periods = form;
            dispatch(setBalanceSheetData(typedResponse));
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
                      <label htmlFor='end_date'>
                        Tanggal Akhir<span style={{ color: 'red' }}>*</span>
                      </label>
                      <Flatpickr
                        id='as_of_date'
                        name='as_of_date'
                        placeholder='Pilih Tanggal'
                        options={{
                          dateFormat: 'Y-m-d',
                          position: isRtl ? 'auto right' : 'auto left',
                        }}
                        className='form-input'
                        onChange={date => handleOnChange(date[0], 'as_of_date')}
                        value={form.as_of_date || ''}
                        style={{
                          borderColor: emptyField.includes('as_of_date')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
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

export default ModalInputBalanceSheet;
