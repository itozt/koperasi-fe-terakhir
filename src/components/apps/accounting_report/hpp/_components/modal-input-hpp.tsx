import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import React, { Fragment, useState } from 'react';
import Flatpickr from 'react-flatpickr';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';

import { useGetHppReport } from '@/hooks/general_ledger/new/reports/useGetHppReport';

import { IRootState } from '@/store';
import { setHppData } from '@/store/general_ledger/hpp';

import { inputHppInitialState } from '@/helpers/utils/general_ledger/hppReport';

interface IModalInputHppProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch?: () => void;
}

const ModalInputHpp = ({ modal, setModal }: IModalInputHppProps) => {
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const dispatch = useDispatch();
  const [form, setForm] = useState(inputHppInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);

  const { refetch, data: _hppData } = useGetHppReport(
    {
      start_date: form.start_date ? String(form.start_date) : '',
      end_date: form.end_date ? String(form.end_date) : '',
    },
    false,
  );

  // Update form state definition happens above, but usage in hook needs to be reactive or we rely on refetch reading current state?
  // Actually, useQuery reads the params from the render cycle.
  // So when we call refetch(), it will use the current params passed to useGetHppReport.

  // Let's ensure params are up to date.

  const mandatoryValidation = () => {
    const temp = { ...form };
    const requiredField = [] as string[];
    const excludeItemField = [] as string[];
    const requiredData = Object.keys(temp).filter(
      data => !excludeItemField.includes(data),
    );
    requiredData.forEach(field => {
      if (
        temp[field as keyof typeof temp] === null ||
        temp[field as keyof typeof temp] === undefined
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

  const handleOnChange = (value: unknown, key: string) => {
    setForm({ ...form, [key]: value });
  };

  const handleCancel = () => {
    setModal(false);
    setForm(inputHppInitialState);
    setEmptyField([]);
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
            setForm(inputHppInitialState);
            setEmptyField([]);
            // response is ApiResponse<HppReportResponse>, check structure
            // The original code expected response directly, likely data inside response
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const responseData = response as any; // Temporary cast until types align completely or if response is the payload
            responseData.periods = form;
            dispatch(setHppData(responseData));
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
                        Tahun Akhir<span style={{ color: 'red' }}>*</span>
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

export default ModalInputHpp;
