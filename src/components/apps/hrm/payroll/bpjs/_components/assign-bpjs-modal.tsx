import { Dialog, Transition } from '@headlessui/react';
import React, { useState } from 'react';
import { Fragment } from 'react';
import Swal from 'sweetalert2';

import { useAssignBPJSToEmployee } from '@/hooks/hrm/bpjs/useAssignBPJSToEmployee';

import { AssignBPJSProperty } from '@/helpers/utils/hrm/bpjs';
import { assignBPJSInitialState } from '@/helpers/utils/hrm/bpjs';

interface AssignBPJSModalProps {
  open: boolean;
  onClose: () => void;
  employeePkid: string;
  initialBPJS?: AssignBPJSProperty[];
  onSuccess: () => void;
}

const BPJSTYPES = [
  { value: 'KESEHATAN', label: 'Kesehatan' },
  { value: 'JHT', label: 'JHT' },
  { value: 'JKK', label: 'JKK' },
  { value: 'JKM', label: 'JKM' },
  { value: 'JP', label: 'JP' },
];

const AssignBPJSModal: React.FC<AssignBPJSModalProps> = ({
  open,
  onClose,
  employeePkid,
  initialBPJS = [],
  onSuccess,
}) => {
  const [selectedType, setSelectedType] = useState<string>('');
  const [form, setForm] = useState(assignBPJSInitialState);
  const [loading, setLoading] = useState(false);
  const assignBPJS = useAssignBPJSToEmployee();

  React.useEffect(() => {
    if (selectedType) {
      const found = initialBPJS.find(
        (b: AssignBPJSProperty) => b.bpjs_type === selectedType,
      );
      setForm({ ...assignBPJSInitialState, ...found, bpjs_type: selectedType });
    } else {
      setForm(assignBPJSInitialState);
    }
  }, [selectedType, initialBPJS]);

  const handleChange = (key: string, value: string | number) => {
    setForm((prev: typeof assignBPJSInitialState) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await assignBPJS.mutateAsync({
        employeePkid,
        data: [{ ...form, bpjs_type: selectedType }],
      });
      Swal.fire('Success', 'BPJS assigned successfully', 'success');
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to assign BPJS';
      Swal.fire('Error', errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <Transition appear show={open} as={Fragment}>
      <Dialog as='div' open={open} onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter='ease-out duration-300'
          enterFrom='opacity-0'
          enterTo='opacity-100'
          leave='ease-in duration-200'
          leaveFrom='opacity-100'
          leaveTo='opacity-0'
        >
          <div className='fixed inset-0 z-[998] bg-[black]/60' />
        </Transition.Child>
        <div className='fixed inset-0 z-[999] flex items-center justify-center'>
          <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark w-full max-w-lg rounded-lg border-0 p-0 text-black'>
            <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
              <h5 className='text-lg font-bold'>Assign BPJS to Employee</h5>
              <button
                onClick={onClose}
                type='button'
                className='text-white-dark hover:text-dark'
              >
                ×
              </button>
            </div>
            <div className='p-5'>
              <form
                onSubmit={handleSubmit}
                className='grid grid-cols-1 md:grid-cols-2 gap-4'
              >
                <div className='col-span-1 md:col-span-2'>
                  <label>
                    Pilih Kategori BPJS <span className='text-red-500'>*</span>
                  </label>
                  <select
                    className='form-input'
                    value={selectedType}
                    onChange={e => setSelectedType(e.target.value)}
                    required
                  >
                    <option value=''>-- Pilih Kategori --</option>
                    {BPJSTYPES.map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                {selectedType && (
                  <>
                    <div>
                      <label>
                        Calculation Type <span className='text-red-500'>*</span>
                      </label>
                      <select
                        className='form-input'
                        value={form.calculation_type || 'PERCENTAGE'}
                        onChange={e =>
                          handleChange('calculation_type', e.target.value)
                        }
                        required
                      >
                        <option value='PERCENTAGE'>Percentage</option>
                        <option value='FIXED'>Fixed</option>
                        <option value='RANGE'>Range</option>
                      </select>
                    </div>
                    <div>
                      <label>
                        Calculation Base <span className='text-red-500'>*</span>
                      </label>
                      <select
                        className='form-input'
                        value={form.calculation_base || 'BASIC_SALARY'}
                        onChange={e =>
                          handleChange('calculation_base', e.target.value)
                        }
                        required
                      >
                        <option value='BASIC_SALARY'>Basic Salary</option>
                        <option value='TOTAL_SALARY'>Total Amount</option>
                        <option value='FIXED_AMOUNT'>Fixed Amount</option>
                      </select>
                    </div>
                    <div>
                      <label>
                        Company % <span className='text-red-500'>*</span>
                      </label>
                      <input
                        type='number'
                        className='form-input'
                        value={form.company_percentage}
                        onChange={e =>
                          handleChange('company_percentage', e.target.value)
                        }
                        min='0'
                        step='0.01'
                        required
                      />
                    </div>
                    <div>
                      <label>
                        Employee % <span className='text-red-500'>*</span>
                      </label>
                      <input
                        type='number'
                        className='form-input'
                        value={form.employee_percentage}
                        onChange={e =>
                          handleChange('employee_percentage', e.target.value)
                        }
                        min='0'
                        step='0.01'
                        required
                      />
                    </div>
                    <div>
                      <label>Company Amount</label>
                      <input
                        type='number'
                        className='form-input'
                        value={form.company_amount}
                        onChange={e =>
                          handleChange('company_amount', e.target.value)
                        }
                        min='0'
                      />
                    </div>
                    <div>
                      <label>Employee Amount</label>
                      <input
                        type='number'
                        className='form-input'
                        value={form.employee_amount}
                        onChange={e =>
                          handleChange('employee_amount', e.target.value)
                        }
                        min='0'
                      />
                    </div>
                    <div>
                      <label>Min Salary Base</label>
                      <input
                        type='number'
                        className='form-input'
                        value={form.min_salary_base}
                        onChange={e =>
                          handleChange('min_salary_base', e.target.value)
                        }
                        min='0'
                      />
                    </div>
                    <div>
                      <label>Max Salary Base</label>
                      <input
                        type='number'
                        className='form-input'
                        value={form.max_salary_base}
                        onChange={e =>
                          handleChange('max_salary_base', e.target.value)
                        }
                        min='0'
                      />
                    </div>
                    <div className='md:col-span-2'>
                      <label>Description</label>
                      <input
                        type='text'
                        className='form-input'
                        value={form.description}
                        onChange={e =>
                          handleChange('description', e.target.value)
                        }
                      />
                    </div>
                  </>
                )}
                <div className='md:col-span-2 flex justify-end gap-2'>
                  <button
                    type='button'
                    className='btn btn-outline-danger'
                    onClick={onClose}
                    disabled={loading}
                  >
                    Discard
                  </button>
                  <button
                    type='submit'
                    className='btn btn-primary ltr:ml-4 rtl:mr-4'
                    disabled={loading || !selectedType}
                  >
                    {loading
                      ? form.pkid
                        ? 'Updating...'
                        : 'Creating...'
                      : form.pkid
                        ? 'Update'
                        : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
    </Transition>
  );
};

export default AssignBPJSModal;
