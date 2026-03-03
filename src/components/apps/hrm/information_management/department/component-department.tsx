'use client';

import { Plus, Users } from 'lucide-react';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { useGetAllDepartment } from '@/hooks/hrm/department/useGetAllDepartment';

import DepartmentTable from '@/components/apps/hrm/information_management/department/_components/department-table';
import ModalDepartment from '@/components/apps/hrm/information_management/department/_components/modal-department';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { DepartmentProperty } from '@/helpers/utils/hrm/department';

const ComponentsDepartment = () => {
  const dispatch = useDispatch();
  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );
  const { data: listCategory, isLoading, refetch } = useGetAllDepartment();
  // Statistics
  const totalDepartments = listCategory?.data?.length || 0;
  const activeDepartments =
    listCategory?.data?.filter(
      (dept: DepartmentProperty) => dept.status === 'Active',
    )?.length || 0;
  const totalEmployees =
    listCategory?.data?.reduce(
      (sum: number, dept: DepartmentProperty) =>
        sum + (dept.employee_count || 0),
      0,
    ) || 0;

  const handleSetModal = (isOpen: boolean) => {
    dispatch(setModalForm(isOpen));
  };
  const handleSetModalEdit = (isOpen: boolean) => {
    dispatch(setModalEdit(isOpen));
  };

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        {' '}
        <div className='flex items-center space-x-3'>
          <div className='flex items-center justify-center w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg'>
            <Users className='w-5 h-5 text-indigo-600 dark:text-indigo-400' />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
              Department Management
            </h1>
            <p className='text-sm text-gray-600 dark:text-gray-400'>
              Manage organizational structure and departments
            </p>
          </div>
        </div>
        <button
          type='button'
          className='btn btn-primary flex items-center space-x-2'
          onClick={() => dispatch(setModalForm(true))}
        >
          <Plus className='w-4 h-4' />
          <span>Add Department</span>
        </button>
      </div>
      {/* Statistics Dashboard */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
        <div className='bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 p-4 rounded-lg border border-indigo-200 dark:border-indigo-800'>
          <div className='text-center'>
            <div className='text-2xl font-bold text-indigo-600 dark:text-indigo-400'>
              {totalDepartments}
            </div>
            <div className='text-sm text-indigo-600 dark:text-indigo-400'>
              Total Departments
            </div>
          </div>
        </div>

        <div className='bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800'>
          <div className='text-center'>
            <div className='text-2xl font-bold text-green-600 dark:text-green-400'>
              {activeDepartments}
            </div>
            <div className='text-sm text-green-600 dark:text-green-400'>
              Active Departments
            </div>
          </div>
        </div>

        <div className='bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800'>
          <div className='text-center'>
            <div className='text-2xl font-bold text-blue-600 dark:text-blue-400'>
              {totalEmployees}
            </div>
            <div className='text-sm text-blue-600 dark:text-blue-400'>
              Total Employees
            </div>
          </div>
        </div>
      </div>{' '}
      <ModalDepartment
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      {/* Department Table */}
      <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'>
        <DepartmentTable
          data={listCategory?.data}
          permission={`
            R
            U
            D
          `}
          isLoading={isLoading}
          refetch={refetch}
        />
      </div>
    </div>
  );
};

export default ComponentsDepartment;
