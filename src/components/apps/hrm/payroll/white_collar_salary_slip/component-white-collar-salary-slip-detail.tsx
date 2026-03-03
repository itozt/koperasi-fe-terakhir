'use client';

import {
  ArrowLeftIcon,
  BanknotesIcon,
  CheckCircleIcon,
  DocumentArrowDownIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { writeCurrency } from '@/lib/money';
import { useGetAllAllowance } from '@/hooks/hrm/allowance/useGetAllAllowance';
import { useCreateAllowanceTransaction } from '@/hooks/hrm/allowance_transaction/useCreateAllowanceTransaction';
import { useDeleteAllowanceTransaction } from '@/hooks/hrm/allowance_transaction/useDeleteAllowanceTransaction';
import { useGetAllowanceTransactionByPkid } from '@/hooks/hrm/allowance_transaction/useGetAllowanceTransactionByPkid';
import { useToggleAllowanceTransactionInclude } from '@/hooks/hrm/allowance_transaction/useToggleAllowanceTransactionInclude';
import {
  useApproveSalarySlip,
  usePaySalarySlip,
  useRecalculateSlip,
  useUpdateSalarySlip,
} from '@/hooks/hrm/payroll/usePayrollApi';
import { useGetAllReduction } from '@/hooks/hrm/reduction/useGetAllReduction';
import { useCreateReductionTransaction } from '@/hooks/hrm/reduction_transaction/useCreateReductionTransaction';
import { useDeleteReductionTransaction } from '@/hooks/hrm/reduction_transaction/useDeleteReductionTransaction';
import { useGenerateBpjsReductions } from '@/hooks/hrm/reduction_transaction/useGenerateBpjsReductions';
import { useGetReductionTransactionBySlipId } from '@/hooks/hrm/reduction_transaction/useGetReductionTransactionBySlipId';
import { useToggleReductionTransactionInclude } from '@/hooks/hrm/reduction_transaction/useToggleReductionTransactionInclude';
import { useGetSalarySlipWhiteByPkid } from '@/hooks/hrm/salary_slip/useGetSalarySlipWhiteByPkid';

import {
  CreateSalarySlipInputDTO,
  WhiteCollarSummary,
} from '@/helpers/utils/hrm/payroll';

type AllowanceRow = {
  pkid: number;
  allowance_name_snapshot?: string;
  allowance?: { name?: string };
  include_in_calc?: boolean;
  eligible_quantity?: number;
  unit_amount?: number;
  base_amount?: number;
  tax_amount?: number;
  bpjs_amount?: number;
  actual_amount?: number;
  source_type?: 'AUTO' | 'MANUAL';
};

type ReductionRow = {
  pkid: number;
  reduction?: { name?: string; code?: string };
  include_in_calc?: boolean;
  base_amount?: number;
  actual_amount?: number;
  status?: string;
};

type AllowanceMaster = {
  pkid: number;
  code: string;
  name: string;
  amount?: number;
  allowance_type?: string;
};

type ReductionMaster = {
  pkid: number;
  code: string;
  name: string;
  amount?: number;
  reduction_type?: string;
};

interface IWhiteCollarSalarySlipDetail {
  pkid: number;
}

const ComponentsWhiteCollarSalarySlipDetail = ({
  pkid,
}: IWhiteCollarSalarySlipDetail) => {
  const router = useRouter();
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedData, setEditedData] =
    useState<Partial<WhiteCollarSummary> | null>(null);
  const [showAllowanceModal, setShowAllowanceModal] = useState(false);
  const [showReductionModal, setShowReductionModal] = useState(false);

  // API Hooks
  const {
    data: salarySlipResponse,
    isLoading,
    refetch,
  } = useGetSalarySlipWhiteByPkid(pkid);

  const salarySlipData = salarySlipResponse?.data;

  const approveSalarySlipMutation = useApproveSalarySlip();
  const paySalarySlipMutation = usePaySalarySlip();
  const updateSalarySlipMutation = useUpdateSalarySlip();

  // Allowance hooks
  const { data: allowanceTx, refetch: refetchAllowance } =
    useGetAllowanceTransactionByPkid(pkid);
  const { data: allAllowances } = useGetAllAllowance();
  const toggleAllowanceInclude = useToggleAllowanceTransactionInclude();
  const createAllowanceTransaction = useCreateAllowanceTransaction();
  const deleteAllowanceTransaction = useDeleteAllowanceTransaction();

  // Reduction hooks
  const { data: reductionTx, refetch: refetchReduction } =
    useGetReductionTransactionBySlipId(pkid);
  const { data: allReductions } = useGetAllReduction();
  const generateBpjs = useGenerateBpjsReductions();
  const toggleReductionInclude = useToggleReductionTransactionInclude();
  const createReductionTransaction = useCreateReductionTransaction();
  const deleteReductionTransaction = useDeleteReductionTransaction();

  const recalcSlip = useRecalculateSlip();

  // Initialize edit data when salary slip data loads
  useEffect(() => {
    if (salarySlipData && !editedData) {
      setEditedData(salarySlipData);
    }
  }, [salarySlipData, editedData]);

  const handleWriteCurrency = (value: number | string) =>
    writeCurrency(Number(value));

  const handleGoBack = () => {
    router.back();
  };

  const handleEditToggle = () => {
    if (isEditMode) {
      // Cancel edit - reset data
      setEditedData(salarySlipData);
    }
    setIsEditMode(!isEditMode);
  };

  const handleSave = async () => {
    try {
      if (!editedData) return;

      // Map the edited data to CreateSalarySlipInputDTO format
      const updateData: CreateSalarySlipInputDTO = {
        employee_pkid: editedData.employee_pkid || 0,
        period_month: editedData.period_month || 1,
        period_year: editedData.period_year || new Date().getFullYear(),
        start_date: editedData.start_date
          ? new Date(editedData.start_date)
          : new Date(),
        end_date: editedData.end_date
          ? new Date(editedData.end_date)
          : new Date(),
        performance_bonus: Number(editedData.performance_bonus) || 0,
        attendance_bonus: Number(editedData.attendance_bonus) || 0,
        additional_allowances: Number(editedData.other_allowance) || 0,
        additional_deductions: Number(editedData.other_deduction) || 0,
        notes: editedData.notes || '',
        employee_category: 'WHITE_COLLAR',
      };

      await updateSalarySlipMutation.mutateAsync({
        pkid,
        data: updateData,
      });

      Swal.fire('Success!', 'Salary slip updated successfully', 'success');
      setIsEditMode(false);
      refetch();
    } catch {
      Swal.fire('Error!', 'Failed to update salary slip', 'error');
    }
  };

  const handleApprove = async () => {
    try {
      const result = await Swal.fire({
        title: 'Approve Salary Slip',
        text: 'Are you sure you want to approve this salary slip?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Approve',
        cancelButtonText: 'Cancel',
      });

      if (result.isConfirmed) {
        await approveSalarySlipMutation.mutateAsync(pkid);
        Swal.fire('Success!', 'Salary slip approved successfully', 'success');
        refetch();
      }
    } catch {
      Swal.fire('Error!', 'Failed to approve salary slip', 'error');
    }
  };

  const handlePay = async () => {
    try {
      const result = await Swal.fire({
        title: 'Mark as Paid',
        text: 'Are you sure you want to mark this salary slip as paid?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Mark as Paid',
        cancelButtonText: 'Cancel',
      });

      if (result.isConfirmed) {
        await paySalarySlipMutation.mutateAsync(pkid);
        Swal.fire(
          'Success!',
          'Salary slip marked as paid successfully',
          'success',
        );
        refetch();
      }
    } catch {
      Swal.fire('Error!', 'Failed to mark salary slip as paid', 'error');
    }
  };

  const handleCancel = async () => {
    try {
      const result = await Swal.fire({
        title: 'Cancel Salary Slip',
        text: 'Are you sure you want to cancel this salary slip?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Cancel Slip',
        cancelButtonText: 'Keep Active',
        confirmButtonColor: '#d33',
      });

      if (result.isConfirmed) {
        // For now, we'll call the regular update with partial data
        // In the future, this should use a dedicated status update API
        Swal.fire(
          'Info',
          'Cancel functionality will be implemented with proper status update API',
          'info',
        );
      }
    } catch {
      Swal.fire('Error!', 'Failed to cancel salary slip', 'error');
    }
  };

  const handleFieldChange = (
    field: keyof WhiteCollarSummary,
    value: string | number,
  ) => {
    setEditedData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddAllowance = () => {
    setShowAllowanceModal(true);
  };

  const handleAddReduction = () => {
    setShowReductionModal(true);
  };

  const handleSelectAllowance = async (allowanceId: number) => {
    try {
      const allowance = allAllowances?.data?.find(
        (a: AllowanceMaster) => a.pkid === allowanceId,
      );
      if (!allowance) return;

      await createAllowanceTransaction.mutateAsync({
        code: `AT-${pkid}-${allowanceId}-${Date.now()}`,
        salary_slip_pkid: pkid,
        allowance_pkid: allowanceId,
        employee_pkid: salarySlipData?.employee_pkid || 0,
        calculation_date: new Date(),
        period_start: salarySlipData?.start_date
          ? new Date(salarySlipData.start_date)
          : new Date(),
        period_end: salarySlipData?.end_date
          ? new Date(salarySlipData.end_date)
          : new Date(),
        base_amount: allowance.amount || 0,
        actual_amount: allowance.amount || 0,
        tax_amount: 0,
        bpjs_amount: 0,
        status: 'DRAFT',
        journal_status: 'PENDING',
        include_in_calc: true,
        source_type: 'MANUAL',
      });

      await Promise.all([
        refetchAllowance(),
        recalcSlip.mutateAsync(pkid),
        refetch(),
      ]);
      setShowAllowanceModal(false);
      Swal.fire('Success', 'Allowance added successfully', 'success');
    } catch {
      Swal.fire('Error', 'Failed to add allowance', 'error');
    }
  };

  const handleSelectReduction = async (reductionId: number) => {
    try {
      const reduction = allReductions?.data?.find(
        (r: ReductionMaster) => r.pkid === reductionId,
      );
      if (!reduction) return;

      await createReductionTransaction.mutateAsync({
        code: `RT-${pkid}-${reductionId}-${Date.now()}`,
        salary_slip_pkid: pkid,
        reduction_pkid: reductionId,
        employee_pkid: salarySlipData?.employee_pkid || 0,
        period_start: salarySlipData?.start_date
          ? new Date(salarySlipData.start_date)
          : new Date(),
        period_end: salarySlipData?.end_date
          ? new Date(salarySlipData.end_date)
          : new Date(),
        base_amount: reduction.amount || 0,
        actual_amount: reduction.amount || 0,
        status: 'DRAFT',
        journal_status: 'PENDING',
        include_in_calc: true,
      });

      await Promise.all([
        refetchReduction(),
        recalcSlip.mutateAsync(pkid),
        refetch(),
      ]);
      setShowReductionModal(false);
      Swal.fire('Success', 'Reduction added successfully', 'success');
    } catch {
      Swal.fire('Error', 'Failed to add reduction', 'error');
    }
  };

  const handleGenerateBpjsReductions = async () => {
    try {
      await generateBpjs.mutateAsync(pkid);
      await Promise.all([
        refetchReduction(),
        recalcSlip.mutateAsync(pkid),
        refetch(),
      ]);
      Swal.fire('Success', 'BPJS reductions generated successfully', 'success');
    } catch {
      Swal.fire('Error', 'Failed to generate BPJS reductions', 'error');
    }
  };

  const handleRecalculate = async () => {
    try {
      await recalcSlip.mutateAsync(pkid);
      await Promise.all([refetchAllowance(), refetchReduction(), refetch()]);
      Swal.fire('Recalculated', 'Slip totals updated', 'success');
    } catch {
      Swal.fire('Error', 'Failed to recalculate', 'error');
    }
  };

  const handleToggleAllowanceInclude = async (txId: number) => {
    try {
      await toggleAllowanceInclude.mutateAsync(txId);
      await Promise.all([
        recalcSlip.mutateAsync(pkid),
        refetchAllowance(),
        refetch(),
      ]);
    } catch {
      Swal.fire('Error', 'Failed to update allowance include flag', 'error');
    }
  };

  const handleToggleReductionInclude = async (txId: number) => {
    try {
      await toggleReductionInclude.mutateAsync(txId);
      await Promise.all([
        recalcSlip.mutateAsync(pkid),
        refetchReduction(),
        refetch(),
      ]);
    } catch {
      Swal.fire('Error', 'Failed to update reduction include flag', 'error');
    }
  };

  const handleDeleteAllowance = async (txId: number) => {
    try {
      const result = await Swal.fire({
        title: 'Delete Allowance',
        text: 'Are you sure you want to delete this allowance?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Delete',
        confirmButtonColor: '#d33',
      });

      if (result.isConfirmed) {
        await deleteAllowanceTransaction.mutateAsync(txId);
        await Promise.all([
          recalcSlip.mutateAsync(pkid),
          refetchAllowance(),
          refetch(),
        ]);
        Swal.fire('Deleted', 'Allowance deleted successfully', 'success');
      }
    } catch {
      Swal.fire('Error', 'Failed to delete allowance', 'error');
    }
  };

  const handleDeleteReduction = async (txId: number) => {
    try {
      const result = await Swal.fire({
        title: 'Delete Reduction',
        text: 'Are you sure you want to delete this reduction?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Delete',
        confirmButtonColor: '#d33',
      });

      if (result.isConfirmed) {
        await deleteReductionTransaction.mutateAsync(txId);
        await Promise.all([
          recalcSlip.mutateAsync(pkid),
          refetchReduction(),
          refetch(),
        ]);
        Swal.fire('Deleted', 'Reduction deleted successfully', 'success');
      }
    } catch {
      Swal.fire('Error', 'Failed to delete reduction', 'error');
    }
  };

  if (isLoading) {
    return (
      <div className='space-y-5'>
        <div className='flex justify-center items-center h-64'>
          <div className='animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500'></div>
        </div>
      </div>
    );
  }

  if (!salarySlipData) {
    return (
      <div className='space-y-5'>
        <div className='text-center py-8'>
          <h3 className='text-lg font-medium text-gray-900'>
            Salary slip not found
          </h3>
        </div>
      </div>
    );
  }

  const data = editedData || salarySlipData;
  const canEdit =
    data.payment_status === 'CALCULATED' || data.payment_status === 'DRAFT';
  const canApprove = data.payment_status === 'CALCULATED';
  const canPay = data.payment_status === 'APPROVED';
  const canCancel =
    data.payment_status !== 'PAID' && data.payment_status !== 'CANCELLED';

  return (
    <div className='space-y-5'>
      {/* Header Section */}
      <div className='bg-white rounded-lg border p-6 shadow-sm'>
        <div className='flex items-center justify-between mb-4'>
          <div className='flex items-center space-x-4'>
            <button
              onClick={handleGoBack}
              className='inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
            >
              <ArrowLeftIcon className='h-4 w-4 mr-1' />
              Back
            </button>
            <div>
              <h1 className='text-2xl font-bold text-gray-900'>
                Salary Slip Detail
              </h1>
              <p className='text-sm text-gray-500'>
                Code: {data.code} | Employee:{' '}
                {data.Employee?.fullname || `ID: ${data.employee_pkid}`}
              </p>
            </div>
          </div>

          {/* Status Badge */}
          <span
            className={`px-3 py-1 text-sm font-medium rounded-full ${
              data.payment_status === 'PAID'
                ? 'bg-green-100 text-green-800'
                : data.payment_status === 'APPROVED'
                  ? 'bg-blue-100 text-blue-800'
                  : data.payment_status === 'CALCULATED'
                    ? 'bg-yellow-100 text-yellow-800'
                    : data.payment_status === 'CANCELLED'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-gray-100 text-gray-800'
            }`}
          >
            {data.payment_status}
          </span>
        </div>

        {/* Action Buttons */}
        <div className='flex flex-wrap gap-2 pt-4 border-t'>
          {canEdit && (
            <button
              onClick={isEditMode ? handleSave : handleEditToggle}
              disabled={updateSalarySlipMutation.isPending}
              className={`inline-flex items-center px-3 py-2 border text-sm leading-4 font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                isEditMode
                  ? 'border-green-300 text-green-700 bg-green-50 hover:bg-green-100 focus:ring-green-500'
                  : 'border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100 focus:ring-blue-500'
              }`}
            >
              <PencilIcon className='h-4 w-4 mr-1' />
              {isEditMode ? 'Save Changes' : 'Edit'}
            </button>
          )}

          {isEditMode && (
            <button
              onClick={handleEditToggle}
              className='inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500'
            >
              <XCircleIcon className='h-4 w-4 mr-1' />
              Cancel Edit
            </button>
          )}

          {canApprove && !isEditMode && (
            <button
              onClick={handleApprove}
              disabled={approveSalarySlipMutation.isPending}
              className='inline-flex items-center px-3 py-2 border border-green-300 text-sm leading-4 font-medium rounded-md text-green-700 bg-green-50 hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500'
            >
              <CheckCircleIcon className='h-4 w-4 mr-1' />
              Approve
            </button>
          )}

          {canPay && !isEditMode && (
            <button
              onClick={handlePay}
              disabled={paySalarySlipMutation.isPending}
              className='inline-flex items-center px-3 py-2 border border-emerald-300 text-sm leading-4 font-medium rounded-md text-emerald-700 bg-emerald-50 hover:bg-emerald-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500'
            >
              <BanknotesIcon className='h-4 w-4 mr-1' />
              Mark as Paid
            </button>
          )}

          {canCancel && !isEditMode && (
            <button
              onClick={handleCancel}
              disabled={updateSalarySlipMutation.isPending}
              className='inline-flex items-center px-3 py-2 border border-red-300 text-sm leading-4 font-medium rounded-md text-red-700 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500'
            >
              <XCircleIcon className='h-4 w-4 mr-1' />
              Cancel
            </button>
          )}

          <button
            onClick={() => window.print()}
            className='inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500'
          >
            <DocumentArrowDownIcon className='h-4 w-4 mr-1' />
            Export/Print
          </button>
        </div>
      </div>

      {/* Employee Information */}
      <div className='bg-white rounded-lg border p-6 shadow-sm'>
        <h2 className='text-lg font-semibold text-gray-900 mb-4'>
          Employee Information
        </h2>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          <div>
            <label className='block text-sm font-medium text-gray-700'>
              Employee Name
            </label>
            <p className='mt-1 text-sm text-gray-900'>
              {data.Employee?.fullname || `Employee ID: ${data.employee_pkid}`}
            </p>
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700'>
              Employee Code
            </label>
            <p className='mt-1 text-sm text-gray-900'>
              {data.Employee?.code || 'N/A'}
            </p>
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700'>
              Period
            </label>
            <p className='mt-1 text-sm text-gray-900'>
              {data.period_month}/{data.period_year}
            </p>
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700'>
              Salary Slip Code
            </label>
            <p className='mt-1 text-sm text-gray-900'>{data.code}</p>
          </div>
        </div>
      </div>

      {/* Salary Details */}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        {/* Basic Salary Components */}
        <div className='bg-white rounded-lg border p-6 shadow-sm'>
          <h2 className='text-lg font-semibold text-gray-900 mb-4'>
            Basic Salary Components
          </h2>
          <div className='space-y-4'>
            <div className='flex justify-between items-center'>
              <label className='text-sm font-medium text-gray-700'>
                Base Salary
              </label>
              {isEditMode ? (
                <input
                  type='number'
                  value={data.base_salary}
                  onChange={e =>
                    handleFieldChange('base_salary', e.target.value)
                  }
                  className='w-32 px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              ) : (
                <span className='text-sm text-gray-900'>
                  {handleWriteCurrency(data.base_salary)}
                </span>
              )}
            </div>
            <div className='flex justify-between items-center'>
              <label className='text-sm font-medium text-gray-700'>
                Position Allowance
              </label>
              {isEditMode ? (
                <input
                  type='number'
                  value={data.position_allowance}
                  onChange={e =>
                    handleFieldChange('position_allowance', e.target.value)
                  }
                  className='w-32 px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              ) : (
                <span className='text-sm text-gray-900'>
                  {handleWriteCurrency(data.position_allowance)}
                </span>
              )}
            </div>
            <div className='flex justify-between items-center'>
              <label className='text-sm font-medium text-gray-700'>
                Family Allowance
              </label>
              {isEditMode ? (
                <input
                  type='number'
                  value={data.family_allowance}
                  onChange={e =>
                    handleFieldChange('family_allowance', e.target.value)
                  }
                  className='w-32 px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              ) : (
                <span className='text-sm text-gray-900'>
                  {handleWriteCurrency(data.family_allowance)}
                </span>
              )}
            </div>
            <div className='flex justify-between items-center'>
              <label className='text-sm font-medium text-gray-700'>
                Overtime Pay
              </label>
              {isEditMode ? (
                <input
                  type='number'
                  value={data.overtime_pay}
                  onChange={e =>
                    handleFieldChange('overtime_pay', e.target.value)
                  }
                  className='w-32 px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              ) : (
                <span className='text-sm text-gray-900'>
                  {handleWriteCurrency(data.overtime_pay)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Allowances (Auto/Manual) */}
        <div className='bg-white rounded-lg border p-6 shadow-sm'>
          <div className='flex items-center justify-between mb-4'>
            <h2 className='text-lg font-semibold text-gray-900'>Allowances</h2>
            <div className='flex gap-2'>
              <button
                onClick={handleAddAllowance}
                className='inline-flex items-center px-3 py-1 text-sm rounded border border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100'
              >
                <PlusIcon className='h-4 w-4 mr-1' />
                Add Allowance
              </button>
              <button
                onClick={handleRecalculate}
                className='px-3 py-1 text-sm rounded border border-emerald-300 text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
              >
                Recalculate
              </button>
            </div>
          </div>

          <div className='overflow-x-auto'>
            <table className='min-w-full divide-y divide-gray-200 text-sm'>
              <thead className='bg-gray-50'>
                <tr>
                  <th className='px-3 py-2 text-left font-medium text-gray-700'>
                    Include
                  </th>
                  <th className='px-3 py-2 text-left font-medium text-gray-700'>
                    Name
                  </th>
                  <th className='px-3 py-2 text-right font-medium text-gray-700'>
                    Qty
                  </th>
                  <th className='px-3 py-2 text-right font-medium text-gray-700'>
                    Unit
                  </th>
                  <th className='px-3 py-2 text-right font-medium text-gray-700'>
                    Base
                  </th>
                  <th className='px-3 py-2 text-right font-medium text-gray-700'>
                    Tax
                  </th>
                  <th className='px-3 py-2 text-right font-medium text-gray-700'>
                    BPJS
                  </th>
                  <th className='px-3 py-2 text-right font-medium text-gray-700'>
                    Actual
                  </th>
                  <th className='px-3 py-2 text-left font-medium text-gray-700'>
                    Source
                  </th>
                  <th className='px-3 py-2 text-center font-medium text-gray-700'>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-100'>
                {Array.isArray(allowanceTx) && allowanceTx.length > 0 ? (
                  (allowanceTx as AllowanceRow[]).map(row => (
                    <tr key={row.pkid}>
                      <td className='px-3 py-2'>
                        <input
                          type='checkbox'
                          checked={!!row.include_in_calc}
                          onChange={() =>
                            handleToggleAllowanceInclude(row.pkid)
                          }
                        />
                      </td>
                      <td className='px-3 py-2'>
                        {row.allowance_name_snapshot ||
                          row.allowance?.name ||
                          '-'}
                      </td>
                      <td className='px-3 py-2 text-right'>
                        {row.eligible_quantity ?? '-'}
                      </td>
                      <td className='px-3 py-2 text-right'>
                        {handleWriteCurrency(row.unit_amount || 0)}
                      </td>
                      <td className='px-3 py-2 text-right'>
                        {handleWriteCurrency(row.base_amount || 0)}
                      </td>
                      <td className='px-3 py-2 text-right'>
                        {handleWriteCurrency(row.tax_amount || 0)}
                      </td>
                      <td className='px-3 py-2 text-right'>
                        {handleWriteCurrency(row.bpjs_amount || 0)}
                      </td>
                      <td className='px-3 py-2 text-right font-medium'>
                        {handleWriteCurrency(row.actual_amount || 0)}
                      </td>
                      <td className='px-3 py-2'>
                        <span
                          className={`px-2 py-0.5 text-xs rounded ${
                            row.source_type === 'AUTO'
                              ? 'bg-indigo-100 text-indigo-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {row.source_type || 'MANUAL'}
                        </span>
                      </td>
                      <td className='px-3 py-2 text-center'>
                        <button
                          onClick={() => handleDeleteAllowance(row.pkid)}
                          className='text-red-600 hover:text-red-800'
                          title='Delete'
                        >
                          <TrashIcon className='h-4 w-4' />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      className='px-3 py-8 text-center text-gray-500'
                      colSpan={10}
                    >
                      No allowance transactions yet. Click "Add Allowance" to
                      add one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Reductions/Deductions */}
        <div className='bg-white rounded-lg border p-6 shadow-sm'>
          <div className='flex items-center justify-between mb-4'>
            <h2 className='text-lg font-semibold text-gray-900'>
              Reductions & Deductions
            </h2>
            <div className='flex gap-2'>
              <button
                onClick={handleGenerateBpjsReductions}
                className='inline-flex items-center px-3 py-1 text-sm rounded border border-purple-300 text-purple-700 bg-purple-50 hover:bg-purple-100'
              >
                Generate BPJS Deductions
              </button>
              <button
                onClick={handleAddReduction}
                className='inline-flex items-center px-3 py-1 text-sm rounded border border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100'
              >
                <PlusIcon className='h-4 w-4 mr-1' />
                Add Reduction
              </button>
            </div>
          </div>

          <div className='overflow-x-auto'>
            <table className='min-w-full divide-y divide-gray-200 text-sm'>
              <thead className='bg-gray-50'>
                <tr>
                  <th className='px-3 py-2 text-left font-medium text-gray-700'>
                    Include
                  </th>
                  <th className='px-3 py-2 text-left font-medium text-gray-700'>
                    Name
                  </th>
                  <th className='px-3 py-2 text-right font-medium text-gray-700'>
                    Base Amount
                  </th>
                  <th className='px-3 py-2 text-right font-medium text-gray-700'>
                    Actual Amount
                  </th>
                  <th className='px-3 py-2 text-left font-medium text-gray-700'>
                    Status
                  </th>
                  <th className='px-3 py-2 text-center font-medium text-gray-700'>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-100'>
                {Array.isArray(reductionTx) && reductionTx.length > 0 ? (
                  (reductionTx as ReductionRow[]).map(row => (
                    <tr key={row.pkid}>
                      <td className='px-3 py-2'>
                        <input
                          type='checkbox'
                          checked={!!row.include_in_calc}
                          onChange={() =>
                            handleToggleReductionInclude(row.pkid)
                          }
                        />
                      </td>
                      <td className='px-3 py-2'>
                        {row.reduction?.name || row.reduction?.code || '-'}
                      </td>
                      <td className='px-3 py-2 text-right'>
                        {handleWriteCurrency(row.base_amount || 0)}
                      </td>
                      <td className='px-3 py-2 text-right font-medium'>
                        {handleWriteCurrency(row.actual_amount || 0)}
                      </td>
                      <td className='px-3 py-2'>
                        <span className='px-2 py-0.5 text-xs rounded bg-green-100 text-green-700'>
                          {row.status || 'DRAFT'}
                        </span>
                      </td>
                      <td className='px-3 py-2 text-center'>
                        <button
                          onClick={() => handleDeleteReduction(row.pkid)}
                          className='text-red-600 hover:text-red-800'
                          title='Delete'
                        >
                          <TrashIcon className='h-4 w-4' />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      className='px-3 py-8 text-center text-gray-500'
                      colSpan={6}
                    >
                      No reduction transactions yet. Click "Generate BPJS
                      Deductions" or "Add Reduction" to add one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className='bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border-l-4 border-blue-500 p-6'>
        <h2 className='text-lg font-semibold text-gray-900 mb-4'>
          Salary Summary
        </h2>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
          <div className='text-center'>
            <p className='text-sm font-medium text-gray-700'>Gross Salary</p>
            <p className='text-2xl font-bold text-blue-600'>
              {handleWriteCurrency(data.gross_salary)}
            </p>
          </div>
          <div className='text-center'>
            <p className='text-sm font-medium text-gray-700'>
              Total Deductions
            </p>
            <p className='text-2xl font-bold text-red-600'>
              {handleWriteCurrency(data.total_deduction)}
            </p>
          </div>
          <div className='text-center'>
            <p className='text-sm font-medium text-gray-700'>Net Salary</p>
            <p className='text-3xl font-bold text-green-600'>
              {handleWriteCurrency(data.net_salary)}
            </p>
          </div>
        </div>
      </div>

      {/* Payment Information */}
      {data.payment_status === 'PAID' && (
        <div className='bg-white rounded-lg border p-6 shadow-sm'>
          <h2 className='text-lg font-semibold text-gray-900 mb-4'>
            Payment Information
          </h2>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700'>
                Payment Date
              </label>
              <p className='mt-1 text-sm text-gray-900'>
                {data.payment_date
                  ? new Date(data.payment_date).toLocaleDateString()
                  : 'N/A'}
              </p>
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700'>
                Payment Method
              </label>
              <p className='mt-1 text-sm text-gray-900'>
                {data.payment_method || 'N/A'}
              </p>
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700'>
                Payment Reference
              </label>
              <p className='mt-1 text-sm text-gray-900'>
                {data.payment_reference || 'N/A'}
              </p>
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700'>
                Journal Status
              </label>
              <p className='mt-1 text-sm text-gray-900'>
                {data.journal_status || 'N/A'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Notes */}
      {data.notes && (
        <div className='bg-white rounded-lg border p-6 shadow-sm'>
          <h2 className='text-lg font-semibold text-gray-900 mb-4'>Notes</h2>
          <p className='text-sm text-gray-900'>{data.notes}</p>
        </div>
      )}

      {/* Add Allowance Modal */}
      {showAllowanceModal && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <div className='bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto'>
            <div className='flex justify-between items-center mb-4'>
              <h3 className='text-lg font-semibold'>Select Allowance</h3>
              <button
                onClick={() => setShowAllowanceModal(false)}
                className='text-gray-500 hover:text-gray-700'
              >
                <XCircleIcon className='h-6 w-6' />
              </button>
            </div>
            <div className='space-y-2'>
              {allAllowances?.data?.map((allowance: AllowanceMaster) => (
                <button
                  key={allowance.pkid}
                  onClick={() => handleSelectAllowance(allowance.pkid)}
                  className='w-full text-left px-4 py-3 border rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-colors'
                >
                  <div className='flex justify-between items-center'>
                    <div>
                      <p className='font-medium'>{allowance.name}</p>
                      <p className='text-sm text-gray-500'>{allowance.code}</p>
                    </div>
                    <p className='font-semibold text-blue-600'>
                      {handleWriteCurrency(allowance.amount || 0)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add Reduction Modal */}
      {showReductionModal && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <div className='bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto'>
            <div className='flex justify-between items-center mb-4'>
              <h3 className='text-lg font-semibold'>Select Reduction</h3>
              <button
                onClick={() => setShowReductionModal(false)}
                className='text-gray-500 hover:text-gray-700'
              >
                <XCircleIcon className='h-6 w-6' />
              </button>
            </div>
            <div className='space-y-2'>
              {allReductions?.data?.map((reduction: ReductionMaster) => (
                <button
                  key={reduction.pkid}
                  onClick={() => handleSelectReduction(reduction.pkid)}
                  className='w-full text-left px-4 py-3 border rounded-lg hover:bg-red-50 hover:border-red-300 transition-colors'
                >
                  <div className='flex justify-between items-center'>
                    <div>
                      <p className='font-medium'>{reduction.name}</p>
                      <p className='text-sm text-gray-500'>{reduction.code}</p>
                    </div>
                    <p className='font-semibold text-red-600'>
                      {handleWriteCurrency(reduction.amount || 0)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComponentsWhiteCollarSalarySlipDetail;
