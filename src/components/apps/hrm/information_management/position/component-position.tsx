'use client';

import { Box as IconBox, Plus as IconPlus } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { writeCurrency } from '@/lib/money';
import { useGetAllPosition } from '@/hooks/hrm/position/useGetAllPosition';

import ModalPosition from '@/components/apps/hrm/information_management/position/_components/modal-position';
import PositionTable from '@/components/apps/hrm/information_management/position/_components/position-table';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

interface MyData {
  [key: string]: unknown;
}

const ComponentsPosition = () => {
  const dispatch = useDispatch();
  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );
  const { data: listCategory, isLoading, refetch } = useGetAllPosition();
  const [positionData, setPositionData] = useState<MyData[]>();

  useEffect(() => {
    if (listCategory !== undefined) {
      const newArr: MyData[] = [];

      listCategory?.data.map((item: MyData) => {
        newArr.push({
          ...item,
          tunjangan_tetap: handleWriteCurrency(
            Number(item.tunjangan_tetap || 0),
          ),
          blue_cost_ph: item.blue_cost_ph
            ? handleWriteCurrency(Number(item.blue_cost_ph || 0))
            : '-',
        });
      });

      setPositionData(newArr);
    }
  }, [listCategory]);

  const handleWriteCurrency = (value: number) => writeCurrency(value);

  const handleSetModal = (isOpen: boolean) => {
    dispatch(setModalForm(isOpen));
  };
  const handleSetModalEdit = (isOpen: boolean) => {
    dispatch(setModalEdit(isOpen));
  };
  // Calculate statistics
  const totalPositions = positionData?.length || 0;
  const activePositions =
    positionData?.filter((pos: MyData) => pos.status === 'ACTIVE')?.length || 0;
  const totalHeadcount =
    positionData?.reduce(
      (sum: number, pos: MyData) => sum + (Number(pos.current_headcount) || 0),
      0,
    ) || 0;

  return (
    <div className='space-y-5'>
      {/* Modern Header */}
      <div className='panel p-6 bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 border border-purple-200 dark:border-purple-800'>
        <div className='flex items-center justify-between'>
          <div className='flex items-center space-x-4'>
            <div className='p-3 bg-purple-100 dark:bg-purple-900/50 rounded-full'>
              <IconBox className='h-8 w-8 text-purple-600 dark:text-purple-400' />
            </div>
            <div>
              <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
                Position Management
              </h1>
              <p className='text-gray-600 dark:text-gray-400 mt-1'>
                Manage organizational positions, roles, and job structures
              </p>
            </div>
          </div>
          <button
            type='button'
            className='btn btn-primary flex items-center space-x-2'
            onClick={() => dispatch(setModalForm(true))}
          >
            <IconPlus className='h-4 w-4' />
            <span>Add New Position</span>
          </button>
        </div>
      </div>
      {/* Statistics Dashboard */}
      <div className='grid grid-cols-1 sm:grid-cols-3 gap-6'>
        <div className='panel p-6 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border border-purple-200 dark:border-purple-800'>
          <div className='flex items-center justify-between'>
            <div>
              <h3 className='text-lg font-semibold text-purple-800 dark:text-purple-300'>
                Total Positions
              </h3>
              <p className='text-3xl font-bold text-purple-900 dark:text-purple-100 mt-2'>
                {totalPositions}
              </p>
              <p className='text-sm text-purple-600 dark:text-purple-400 mt-1'>
                All defined positions
              </p>
            </div>
            <div className='p-3 bg-purple-200/50 dark:bg-purple-800/50 rounded-full'>
              <IconBox className='h-8 w-8 text-purple-600 dark:text-purple-400' />
            </div>
          </div>
        </div>

        <div className='panel p-6 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border border-green-200 dark:border-green-800'>
          <div className='flex items-center justify-between'>
            <div>
              <h3 className='text-lg font-semibold text-green-800 dark:text-green-300'>
                Active Positions
              </h3>
              <p className='text-3xl font-bold text-green-900 dark:text-green-100 mt-2'>
                {activePositions}
              </p>
              <p className='text-sm text-green-600 dark:text-green-400 mt-1'>
                Currently active roles
              </p>
            </div>
            <div className='p-3 bg-green-200/50 dark:bg-green-800/50 rounded-full'>
              <IconBox className='h-8 w-8 text-green-600 dark:text-green-400' />
            </div>
          </div>
        </div>

        <div className='panel p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200 dark:border-blue-800'>
          <div className='flex items-center justify-between'>
            <div>
              <h3 className='text-lg font-semibold text-blue-800 dark:text-blue-300'>
                Total Headcount
              </h3>
              <p className='text-3xl font-bold text-blue-900 dark:text-blue-100 mt-2'>
                {totalHeadcount}
              </p>
              <p className='text-sm text-blue-600 dark:text-blue-400 mt-1'>
                Current employees
              </p>
            </div>
            <div className='p-3 bg-blue-200/50 dark:bg-blue-800/50 rounded-full'>
              <IconBox className='h-8 w-8 text-blue-600 dark:text-blue-400' />
            </div>
          </div>
        </div>
      </div>{' '}
      <ModalPosition
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      {/* Content Area */}
      <div className='panel'>
        <div className='relative flex h-full flex-col gap-5'>
          <PositionTable
            data={positionData}
            permission={`
              R
              U
              D
              ${listCategory?.headers.can_update === 'true' ? 'U' : ''}
              ${listCategory?.headers.can_delete === 'true' ? 'D' : ''}
            `}
            isLoading={isLoading}
            refetch={refetch}
          />
        </div>
      </div>
    </div>
  );
};

export default ComponentsPosition;
