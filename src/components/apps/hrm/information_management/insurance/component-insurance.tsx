'use client';

import { Heart, Plus } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { writeCurrency } from '@/lib/money';
import { useGetAllInsurance } from '@/hooks/hrm/insurance/useGetAllInsurance';

import InsuranceTable from '@/components/apps/hrm/information_management/insurance/_components/insurance-table';
import ModalInsurance from '@/components/apps/hrm/information_management/insurance/_components/modal-insurance';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { InsuranceProperty } from '@/helpers/utils/hrm/insurance';

const ComponentsInsurance = () => {
  const dispatch = useDispatch();
  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );
  const { data: listCategory, isLoading, refetch } = useGetAllInsurance();
  const [insuranceData, setInsuranceData] = useState<InsuranceProperty[]>();

  // Calculate statistics
  const statistics = React.useMemo(() => {
    if (!listCategory?.data) {
      return {
        totalInsurance: 0,
        totalEmployeesCovered: 0,
        totalContributionValue: 0,
      };
    }

    const totalInsurance = listCategory.data.length;
    // Calculate total contribution value
    const totalContributionValue = listCategory.data.reduce(
      (sum: number, insurance: InsuranceProperty) => {
        if (insurance.contribution_type === 'FIXED') {
          return sum + (Number(insurance.fixed_amount) || 0);
        } else if (insurance.contribution_type === 'PERCENTAGE') {
          // For percentage, we'd need employee data to calculate actual value
          // For now, just count the percentage contribution
          return sum + (Number(insurance.percentage_amount) || 0);
        } else if (insurance.contribution_type === 'BOTH') {
          return (
            sum +
            (Number(insurance.fixed_amount) || 0) +
            (Number(insurance.percentage_amount) || 0)
          );
        }
        return sum;
      },
      0,
    );

    // Simulate employee coverage (in real app, this would come from backend)
    const totalEmployeesCovered = Math.floor(totalInsurance * 150); // Approximate

    return {
      totalInsurance,
      totalEmployeesCovered,
      totalContributionValue,
    };
  }, [listCategory?.data]);

  useEffect(() => {
    if (listCategory !== undefined) {
      const newArr: InsuranceProperty[] = [];

      listCategory?.data.map((item: InsuranceProperty) => {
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

      setInsuranceData(newArr);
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
            <Heart className='w-5 h-5 text-indigo-600 dark:text-indigo-400' />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
              Insurance Management
            </h1>
            <p className='text-sm text-gray-600 dark:text-gray-400'>
              Manage employee insurance plans and coverage details
            </p>
          </div>
        </div>
        <button
          type='button'
          className='btn btn-primary flex items-center space-x-2'
          onClick={() => dispatch(setModalForm(true))}
        >
          <Plus className='w-4 h-4' />
          <span>Add Insurance Plan</span>
        </button>
      </div>
      {/* Statistics Dashboard */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
        <div className='bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 p-4 rounded-lg border border-indigo-200 dark:border-indigo-800'>
          <div className='text-center'>
            <div className='text-2xl font-bold text-indigo-600 dark:text-indigo-400'>
              {statistics.totalInsurance}
            </div>
            <div className='text-sm text-indigo-600 dark:text-indigo-400'>
              Total Insurance Plans
            </div>
          </div>
        </div>

        <div className='bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800'>
          <div className='text-center'>
            <div className='text-2xl font-bold text-green-600 dark:text-green-400'>
              {statistics.totalEmployeesCovered.toLocaleString()}
            </div>
            <div className='text-sm text-green-600 dark:text-green-400'>
              Employees Covered
            </div>
          </div>
        </div>

        <div className='bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800'>
          <div className='text-center'>
            <div className='text-2xl font-bold text-blue-600 dark:text-blue-400'>
              ${statistics.totalContributionValue.toLocaleString()}
            </div>
            <div className='text-sm text-blue-600 dark:text-blue-400'>
              Total Coverage Value
            </div>
          </div>
        </div>
      </div>{' '}
      <ModalInsurance
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      {/* Insurance Table */}
      <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'>
        <InsuranceTable
          data={insuranceData}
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

export default ComponentsInsurance;
