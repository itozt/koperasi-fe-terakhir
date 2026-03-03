'use client';

import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { useGetAllEmployee } from '@/hooks/hrm/employee/useGetAllEmployee';
import { useGetAllWorkShift } from '@/hooks/hrm/workshift/useGetAllWorkShift';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { WorkShiftProperty } from '@/helpers/utils/hrm/workshift';

import BulkAssignmentModal from './_components/modal-bulk-assignment';
import ModalWorkShift from './_components/modal-workshift';
import ShiftSummary from './_components/shift-summary';
import WorkShiftAccordion from './_components/workshift-accordion';

const ComponentWorkShift = () => {
  const dispatch = useDispatch();
  const [defaultDepartmentPkid, setDefaultDepartmentPkid] = useState<
    number | null
  >(null);
  const [bulkAssignmentModal, setBulkAssignmentModal] = useState(false);

  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );
  const {
    data: listWorkShift,
    isLoading,
    refetch,
  } = useGetAllWorkShift() as {
    data?: { data: WorkShiftProperty[]; headers: Record<string, string> };
    isLoading: boolean;
    refetch: () => void;
  };
  const { data: employeeData } = useGetAllEmployee();

  const handleAddShift = (departmentPkid: number) => {
    setDefaultDepartmentPkid(departmentPkid);
    dispatch(setModalForm(true));
  };

  const handleGeneralAddShift = () => {
    setDefaultDepartmentPkid(null);
    dispatch(setModalForm(true));
  };

  return (
    <div className='space-y-5'>
      <div className='flex items-center justify-between'>
        <div className='flex items-center space-x-3'>
          <button
            type='button'
            className='btn btn-primary'
            onClick={handleGeneralAddShift}
          >
            Add New Work Shift
          </button>

          <button
            type='button'
            className='btn btn-secondary'
            onClick={() => setBulkAssignmentModal(true)}
            disabled={!listWorkShift?.data?.length}
          >
            Bulk Assign Employees
          </button>
        </div>

        {/* Quick Stats */}
        <div className='text-right'>
          <div className='text-sm text-gray-600 dark:text-gray-400 mb-1'>
            Total Shifts:{' '}
            <span className='font-semibold text-primary'>
              {listWorkShift?.data?.length || 0}
            </span>
          </div>
          <div className='text-xs text-gray-500 dark:text-gray-400'>
            💡 Use "Manage Employees" button in each department to assign shifts
          </div>
        </div>
      </div>
      <ModalWorkShift
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={val => dispatch(setModalForm(val))}
        setModalEdit={val => dispatch(setModalEdit(val))}
        refetch={refetch}
        defaultDepartmentPkid={defaultDepartmentPkid}
      />

      <BulkAssignmentModal
        modal={bulkAssignmentModal}
        setModal={setBulkAssignmentModal}
        shifts={listWorkShift?.data || []}
        refetch={refetch}
      />

      <div className='relative flex h-full flex-col gap-5'>
        {/* Shift Summary */}
        <ShiftSummary
          shifts={listWorkShift?.data || []}
          employees={employeeData?.data || []}
        />

        <WorkShiftAccordion
          data={listWorkShift?.data}
          permission={
            listWorkShift?.headers?.['can_create'] === 'true' ? 'CRUD' : 'RUD'
          }
          isLoading={isLoading}
          refetch={refetch}
          onAddShift={handleAddShift}
        />
      </div>
    </div>
  );
};

export default ComponentWorkShift;
