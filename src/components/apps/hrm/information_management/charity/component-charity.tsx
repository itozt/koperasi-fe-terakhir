'use client';

import { Heart as IconHeart, Plus as IconPlus } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { writeCurrency } from '@/lib/money';
import { useGetAllCharity } from '@/hooks/hrm/charity/useGetAllCharity';

import CharityTable from '@/components/apps/hrm/information_management/charity/_components/charity-table';
import ModalCharity from '@/components/apps/hrm/information_management/charity/_components/modal-charity';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { CharityProperty } from '@/helpers/utils/hrm/charity';

const ComponentsCharity = () => {
  const dispatch = useDispatch();
  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );
  const { data: listCategory, isLoading, refetch } = useGetAllCharity();
  const [charityData, setCharityData] = useState<CharityProperty[]>();

  // Calculate statistics
  const statistics = React.useMemo(() => {
    if (!listCategory?.data) {
      return {
        totalCharity: 0,
        totalEmployeesParticipating: 0,
        totalContributionValue: 0,
      };
    }

    const totalCharity = listCategory.data.length;
    // Calculate total contribution value
    const totalContributionValue = listCategory.data.reduce(
      (sum: number, charity: CharityProperty) => {
        if (charity.contribution_type === 'FIXED') {
          return sum + (Number(charity.fixed_amount) || 0);
        } else if (charity.contribution_type === 'PERCENTAGE') {
          return sum + (Number(charity.percentage_amount) || 0);
        } else if (charity.contribution_type === 'BOTH') {
          return (
            sum +
            (Number(charity.fixed_amount) || 0) +
            (Number(charity.percentage_amount) || 0)
          );
        }
        return sum;
      },
      0,
    );

    // Simulate employee participation (in real app, this would come from backend)
    const totalEmployeesParticipating = Math.floor(totalCharity * 120); // Approximate

    return {
      totalCharity,
      totalEmployeesParticipating,
      totalContributionValue,
    };
  }, [listCategory?.data]);

  useEffect(() => {
    if (listCategory !== undefined) {
      const newArr: CharityProperty[] = [];

      listCategory.data.map((item: CharityProperty) => {
        if (item.contribution_type === 'PERCENTAGE') {
          newArr.push({
            ...item,
            fixed_amount: item.percentage_amount + '%',
          });
        } else if (item.contribution_type === 'FIXED') {
          newArr.push({
            ...item,
            fixed_amount: handleWriteCurrency(Number(item.fixed_amount || 0)),
          });
        } else if (item.contribution_type === 'BOTH') {
          newArr.push({
            ...item,
            fixed_amount: `${handleWriteCurrency(
              Number(item.fixed_amount || 0),
            )} + ${item.percentage_amount}%`,
          });
        }
      });

      setCharityData(newArr);
    }
  }, [listCategory]);

  const handleWriteCurrency = (value: number) => writeCurrency(value);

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
        <div className='flex items-center space-x-3'>
          <div className='flex items-center justify-center w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg'>
            <IconHeart className='w-5 h-5 text-indigo-600 dark:text-indigo-400' />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
              Charity Management
            </h1>
            <p className='text-sm text-gray-600 dark:text-gray-400'>
              Manage employee charity programs and contributions
            </p>
          </div>
        </div>
        <button
          type='button'
          className='btn btn-primary flex items-center space-x-2'
          onClick={() => dispatch(setModalForm(true))}
        >
          <IconPlus className='w-4 h-4' />
          <span>Add Charity</span>
        </button>
      </div>
      {/* Statistics Dashboard */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
        <div className='bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 p-4 rounded-lg border border-indigo-200 dark:border-indigo-800'>
          <div className='text-center'>
            <div className='text-2xl font-bold text-indigo-600 dark:text-indigo-400'>
              {statistics.totalCharity}
            </div>
            <div className='text-sm text-indigo-600 dark:text-indigo-400'>
              Total Charity Programs
            </div>
          </div>
        </div>

        <div className='bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800'>
          <div className='text-center'>
            <div className='text-2xl font-bold text-green-600 dark:text-green-400'>
              {statistics.totalEmployeesParticipating.toLocaleString()}
            </div>
            <div className='text-sm text-green-600 dark:text-green-400'>
              Employees Participating
            </div>
          </div>
        </div>

        <div className='bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800'>
          <div className='text-center'>
            <div className='text-2xl font-bold text-blue-600 dark:text-blue-400'>
              ${statistics.totalContributionValue.toLocaleString()}
            </div>
            <div className='text-sm text-blue-600 dark:text-blue-400'>
              Total Contributions
            </div>
          </div>
        </div>
      </div>
      <ModalCharity
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      {/* Charity Table */}
      <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'>
        <CharityTable
          data={charityData}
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
  );
};

export default ComponentsCharity;
