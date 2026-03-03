'use client';

import React, { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { useCreateSchedule } from '@/hooks/scheduling/manufacture_scheduling/useCreateSchedule';
import { useUpdateSchedule } from '@/hooks/scheduling/manufacture_scheduling/useUpdateSchedule';

import {
  CreateScheduleRequest,
  ScheduleProperty,
} from '@/helpers/utils/scheduling/schedule';

interface ScheduleFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: ScheduleProperty | null;
  defaultStartDate?: string;
  defaultEndDate?: string;
}

const ScheduleForm = ({
  isOpen,
  onClose,
  initialData,
  defaultStartDate,
  defaultEndDate,
}: ScheduleFormProps) => {
  const [formData, setFormData] = useState<CreateScheduleRequest>({
    job_order_detail_pkid: 1,
    machine_pkid: null,
    start_date: '',
    end_date: '',
    operation_name: '',
    color: '',
  });

  const createMutation = useCreateSchedule();
  const updateMutation = useUpdateSchedule();

  useEffect(() => {
    if (initialData) {
      // Edit mode - populate form with existing data
      setFormData({
        job_order_detail_pkid: initialData.job_order_detail_pkid || 1,
        machine_pkid: initialData.machine_pkid || null,
        start_date: initialData.start_date
          ? new Date(initialData.start_date).toISOString().slice(0, 16)
          : '',
        end_date: initialData.end_date
          ? new Date(initialData.end_date).toISOString().slice(0, 16)
          : '',
        operation_name: initialData.operation_name || '',
        color: initialData.color || '',
      });
    } else {
      // Create mode - use default dates if provided
      setFormData({
        job_order_detail_pkid: 1,
        machine_pkid: null,
        start_date: defaultStartDate || '',
        end_date: defaultEndDate || defaultStartDate || '',
        operation_name: '',
        color: '',
      });
    }
  }, [initialData, defaultStartDate, defaultEndDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (initialData?.pkid) {
        // Update existing schedule
        await updateMutation.mutateAsync({
          pkid: initialData.pkid,
          scheduleData: formData,
        });

        Swal.fire({
          title: 'Success!',
          text: 'Schedule updated successfully',
          icon: 'success',
          confirmButtonText: 'OK',
        });
      } else {
        // Create new schedule
        await createMutation.mutateAsync(formData);

        Swal.fire({
          title: 'Success!',
          text: 'Schedule created successfully',
          icon: 'success',
          confirmButtonText: 'OK',
        });
      }

      onClose();
    } catch {
      Swal.fire({
        title: 'Error!',
        text: 'Failed to save schedule. Please try again.',
        icon: 'error',
        confirmButtonText: 'OK',
      });
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]:
        name === 'job_order_detail_pkid' || name === 'machine_pkid'
          ? value
            ? parseInt(value)
            : null
          : value,
    }));
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-[999] overflow-y-auto'>
      <div className='flex min-h-screen items-center justify-center px-4'>
        <div className='fixed inset-0 bg-[black]/60' onClick={onClose}></div>

        <div className='panel border-0 p-0 rounded-lg overflow-hidden w-full max-w-lg my-8 text-black dark:text-white-dark relative'>
          <div className='flex bg-[#fbfbfb] dark:bg-[#121c2c] items-center justify-between px-5 py-3'>
            <h5 className='font-bold text-lg'>
              {initialData ? 'Edit Schedule' : 'Create New Schedule'}
            </h5>
            <button
              type='button'
              className='text-white-dark hover:text-dark'
              onClick={onClose}
            >
              <svg
                xmlns='http://www.w3.org/2000/svg'
                width='20'
                height='20'
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                strokeWidth='1.5'
                strokeLinecap='round'
                strokeLinejoin='round'
              >
                <line x1='18' y1='6' x2='6' y2='18'></line>
                <line x1='6' y1='6' x2='18' y2='18'></line>
              </svg>
            </button>
          </div>

          <div className='p-5'>
            <form onSubmit={handleSubmit} className='space-y-4'>
              <div>
                <label
                  htmlFor='job_order_detail_pkid'
                  className='block text-sm font-medium mb-1'
                >
                  Job Order Detail ID *
                </label>
                <input
                  type='number'
                  name='job_order_detail_pkid'
                  id='job_order_detail_pkid'
                  value={formData.job_order_detail_pkid}
                  onChange={handleChange}
                  className='form-input w-full'
                  required
                />
              </div>

              <div>
                <label
                  htmlFor='machine_pkid'
                  className='block text-sm font-medium mb-1'
                >
                  Machine ID
                </label>
                <input
                  type='number'
                  name='machine_pkid'
                  id='machine_pkid'
                  value={formData.machine_pkid || ''}
                  onChange={handleChange}
                  className='form-input w-full'
                />
              </div>

              <div>
                <label
                  htmlFor='operation_name'
                  className='block text-sm font-medium mb-1'
                >
                  Operation Name *
                </label>
                <input
                  type='text'
                  name='operation_name'
                  id='operation_name'
                  value={formData.operation_name}
                  onChange={handleChange}
                  className='form-input w-full'
                  required
                />
              </div>

              <div>
                <label
                  htmlFor='start_date'
                  className='block text-sm font-medium mb-1'
                >
                  Start Date & Time *
                </label>
                <input
                  type='datetime-local'
                  name='start_date'
                  id='start_date'
                  value={formData.start_date}
                  onChange={handleChange}
                  className='form-input w-full'
                  required
                />
              </div>

              <div>
                <label
                  htmlFor='end_date'
                  className='block text-sm font-medium mb-1'
                >
                  End Date & Time *
                </label>
                <input
                  type='datetime-local'
                  name='end_date'
                  id='end_date'
                  value={formData.end_date}
                  onChange={handleChange}
                  className='form-input w-full'
                  required
                />
              </div>

              <div>
                <label
                  htmlFor='color'
                  className='block text-sm font-medium mb-1'
                >
                  Color
                </label>
                <select
                  name='color'
                  id='color'
                  value={formData.color}
                  onChange={handleChange}
                  className='form-select w-full'
                >
                  <option value=''>Select Priority</option>
                  <option value='primary'>Production (Blue)</option>
                  <option value='success'>Completed (Green)</option>
                  <option value='warning'>In Progress (Yellow)</option>
                  <option value='danger'>Urgent (Red)</option>
                  <option value='info'>Planning (Light Blue)</option>
                  <option value='secondary'>On Hold (Gray)</option>
                </select>
              </div>

              <div className='flex justify-end space-x-3 mt-6'>
                <button
                  type='button'
                  onClick={onClose}
                  className='btn btn-outline-danger'
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  className='btn btn-primary'
                  disabled={
                    createMutation.isPending || updateMutation.isPending
                  }
                >
                  {createMutation.isPending || updateMutation.isPending
                    ? 'Saving...'
                    : initialData
                      ? 'Update'
                      : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScheduleForm;
