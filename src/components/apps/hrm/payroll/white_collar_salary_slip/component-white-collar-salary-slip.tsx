/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import {
  ChartBarIcon,
  ClockIcon,
  CurrencyDollarIcon,
  DocumentArrowDownIcon,
  PlusIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import React, { useMemo, useState } from 'react';
import Select, { SingleValue } from 'react-select';
import Swal from 'sweetalert2';

import { writeCurrency } from '@/lib/money';
import {
  useApproveSalarySlip,
  useCalculateSalarySlip,
  useCreateSalarySlip,
  useCreateSalarySlipBatch,
  useExportPayrollData,
  useGetEmployeesByCategory,
  useGetWhiteCollarSalarySlips,
  usePaySalarySlip,
} from '@/hooks/hrm/payroll/usePayrollApi';

import WhiteCollarSalarySlipTable from '@/components/apps/hrm/payroll/white_collar_salary_slip/_components/white-collar-salary-slip-table';

import type { EmployeeCategory } from '@/helpers/utils/hrm/salary_slip';

interface SelectedOption {
  value: string;
  label: string;
}

const ComponentsWhiteCollarSalarySlip = () => {
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [selectedCategory] = useState<EmployeeCategory | 'ALL'>('WHITE_COLLAR');

  // API Hooks
  const {
    data: salarySlipData,
    isLoading,
    refetch,
  } = useGetWhiteCollarSalarySlips({
    month: selectedMonth ? parseInt(selectedMonth) : undefined,
    year: selectedYear ? parseInt(selectedYear) : undefined,
    status: selectedStatus || undefined,
  });

  // Get white collar employees for batch generation
  const { data: whiteCollarEmployees } =
    useGetEmployeesByCategory('WHITE_COLLAR');

  const createSalarySlipMutation = useCreateSalarySlip();
  const createBatchSalarySlipMutation = useCreateSalarySlipBatch();
  const approveSalarySlipMutation = useApproveSalarySlip();
  const paySalarySlipMutation = usePaySalarySlip();
  const exportPayrollMutation = useExportPayrollData();
  const calculateSlip = useCalculateSalarySlip();

  // Handler Functions for Salary Slip Operations
  const handleGenerateSingleSalarySlip = async (employeePkid: number) => {
    try {
      const currentDate = new Date();
      const year = selectedYear
        ? parseInt(selectedYear)
        : currentDate.getFullYear();
      const month = selectedMonth
        ? parseInt(selectedMonth)
        : currentDate.getMonth() + 1;

      const result = await Swal.fire({
        title: 'Generate Salary Slip',
        text: `Generate salary slip for employee ${employeePkid} for ${month}/${year}?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Generate',
        cancelButtonText: 'Cancel',
      });

      if (result.isConfirmed) {
        await createSalarySlipMutation.mutateAsync({
          employee_pkid: employeePkid,
          period_month: month,
          period_year: year,
          start_date: new Date(year, month - 1, 1),
          end_date: new Date(year, month, 0),
          employee_category: 'WHITE_COLLAR',
        });

        Swal.fire('Success!', 'Salary slip generated successfully', 'success');
        refetch();
      }
    } catch {
      Swal.fire('Error!', 'Failed to generate salary slip', 'error');
    }
  };

  const handleGenerateBatchSalarySlips = async () => {
    try {
      const currentDate = new Date();
      const year = selectedYear
        ? parseInt(selectedYear)
        : currentDate.getFullYear();
      const month = selectedMonth
        ? parseInt(selectedMonth)
        : currentDate.getMonth() + 1;

      // Check if we have white collar employee data
      if (!whiteCollarEmployees || whiteCollarEmployees.length === 0) {
        Swal.fire(
          'Warning!',
          'No white collar employees found. Please ensure employees are properly categorized.',
          'warning',
        );
        return;
      }

      const result = await Swal.fire({
        title: 'Generate Batch Salary Slips',
        text: `Generate salary slips for ${whiteCollarEmployees.length} white collar employees for ${month}/${year}?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Generate All',
        cancelButtonText: 'Cancel',
      });

      if (result.isConfirmed) {
        // Extract employee IDs from white collar employees
        const employeePkids = whiteCollarEmployees.map(
          (emp: { pkid: number }) => emp.pkid,
        );

        await createBatchSalarySlipMutation.mutateAsync({
          period_month: month,
          period_year: year,
          employee_pkids: employeePkids, // Pass specific white collar employee IDs
          include_processed: false,
          employee_category: 'WHITE_COLLAR',
        });

        Swal.fire(
          'Success!',
          'Batch salary slips generated successfully',
          'success',
        );
        refetch();
      }
    } catch {
      Swal.fire('Error!', 'Failed to generate batch salary slips', 'error');
    }
  };

  const handleApproveSalarySlip = async (salarySlipId: number) => {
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
        await approveSalarySlipMutation.mutateAsync(salarySlipId);
        Swal.fire('Success!', 'Salary slip approved successfully', 'success');
        refetch();
      }
    } catch {
      Swal.fire('Error!', 'Failed to approve salary slip', 'error');
    }
  };

  const handlePaySalarySlip = async (salarySlipId: number) => {
    try {
      const result = await Swal.fire({
        title: 'Pay Salary Slip',
        text: 'Mark this salary slip as paid?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Pay',
        cancelButtonText: 'Cancel',
      });

      if (result.isConfirmed) {
        await paySalarySlipMutation.mutateAsync(salarySlipId);
        Swal.fire('Success!', 'Salary slip marked as paid', 'success');
        refetch();
      }
    } catch {
      Swal.fire('Error!', 'Failed to mark salary slip as paid', 'error');
    }
  };

  const handleExportPayroll = async () => {
    try {
      const currentDate = new Date();
      const year = selectedYear
        ? parseInt(selectedYear)
        : currentDate.getFullYear();
      const month = selectedMonth
        ? parseInt(selectedMonth)
        : currentDate.getMonth() + 1;

      await exportPayrollMutation.mutateAsync({
        category: 'WHITE_COLLAR',
        month,
        year,
        format: 'excel',
      });

      Swal.fire('Success!', 'Payroll data exported successfully', 'success');
    } catch {
      Swal.fire('Error!', 'Failed to export payroll data', 'error');
    }
  };

  const handleGenerateSingleFromFilters = async () => {
    const currentDate = new Date();
    const year = selectedYear
      ? parseInt(selectedYear)
      : currentDate.getFullYear();
    const month = selectedMonth
      ? parseInt(selectedMonth)
      : currentDate.getMonth() + 1;
    const empId = selectedEmployee ? parseInt(selectedEmployee) : undefined;

    if (!empId) {
      Swal.fire(
        'Info',
        'Please select an employee to generate a single slip.',
        'info',
      );
      return;
    }

    try {
      // Step 1: Collect editable presence evaluation inputs
      const { value: formValues, isConfirmed } = await Swal.fire<{
        working_days: number;
        absent_days: number;
        late_days: number;
        overtime_hours: number;
      }>({
        title: 'Presence Evaluation Inputs',
        html: `
          <div style="text-align:left">
            <label>Working Days</label>
            <input id="swal-working-days" type="number" min="0" max="31" value="22" class="swal2-input" />
            <label>Absent Days</label>
            <input id="swal-absent-days" type="number" min="0" max="31" value="0" class="swal2-input" />
            <label>Late Days</label>
            <input id="swal-late-days" type="number" min="0" max="31" value="0" class="swal2-input" />
            <label>Overtime Hours</label>
            <input id="swal-overtime-hours" type="number" min="0" value="0" class="swal2-input" />
          </div>
        `,
        focusConfirm: false,
        preConfirm: () => {
          const working_days = Number(
            (document.getElementById('swal-working-days') as HTMLInputElement)
              .value || '22',
          );
          const absent_days = Number(
            (document.getElementById('swal-absent-days') as HTMLInputElement)
              .value || '0',
          );
          const late_days = Number(
            (document.getElementById('swal-late-days') as HTMLInputElement)
              .value || '0',
          );
          const overtime_hours = Number(
            (document.getElementById('swal-overtime-hours') as HTMLInputElement)
              .value || '0',
          );
          if (working_days < 0 || working_days > 31) {
            Swal.showValidationMessage('Working days must be between 0 and 31');
            return;
          }
          if (absent_days < 0 || late_days < 0 || overtime_hours < 0) {
            Swal.showValidationMessage('Values cannot be negative');
            return;
          }
          return {
            working_days,
            absent_days,
            late_days,
            overtime_hours,
          } as any;
        },
        showCancelButton: true,
        confirmButtonText: 'Preview',
      });

      if (!isConfirmed || !formValues) return;

      // Step 2: Calculate preview using inputs
      const preview = await calculateSlip.mutateAsync({
        employee_pkid: empId,
        period_month: month,
        period_year: year,
        start_date: new Date(year, month - 1, 1),
        end_date: new Date(year, month, 0),
        employee_category: 'WHITE_COLLAR',
        white_collar: {
          monthly_salary: 0, // let backend resolve from grade if supported
          working_days: formValues.working_days,
          absent_days: formValues.absent_days,
          late_days: formValues.late_days,
          overtime_hours: formValues.overtime_hours,
        },
      });

      const confirm = await Swal.fire({
        title: 'Confirm Create Salary Slip',
        html: `<div style="text-align:left">
          <div><strong>Employee ID:</strong> ${empId}</div>
          <div><strong>Period:</strong> ${month}/${year}</div>
          <div style="margin-top:8px"><strong>Preview</strong></div>
          <div>Gross: ${handleWriteCurrency(
            (preview as any)?.gross_salary ?? 0,
          )}</div>
          <div>Net: ${handleWriteCurrency(
            (preview as any)?.net_salary ?? 0,
          )}</div>
        </div>`,
        showCancelButton: true,
        confirmButtonText: 'Create',
      });

      if (confirm.isConfirmed) {
        await createSalarySlipMutation.mutateAsync({
          employee_pkid: empId,
          period_month: month,
          period_year: year,
          start_date: new Date(year, month - 1, 1),
          end_date: new Date(year, month, 0),
          employee_category: 'WHITE_COLLAR',
          white_collar: {
            monthly_salary: 0,
            working_days: formValues.working_days,
            absent_days: formValues.absent_days,
            late_days: formValues.late_days,
            overtime_hours: formValues.overtime_hours,
          },
        });
        Swal.fire('Success', 'Salary slip created.', 'success');
        refetch();
      }
    } catch {
      Swal.fire('Error', 'Failed to create salary slip.', 'error');
    }
  };

  // Enhanced statistics with useMemo for performance
  const statistics = useMemo(() => {
    if (!salarySlipData?.data) return null;

    const filteredItems = salarySlipData.data;
    const totalEmployees = new Set(
      filteredItems.map(item => item.employee_pkid),
    ).size;
    const totalSalary = filteredItems.reduce(
      (sum: number, item) => sum + Number(item.net_salary || 0),
      0,
    );
    const pendingCount = filteredItems.filter(
      item => item.payment_status === 'CALCULATED',
    ).length;
    const paidCount = filteredItems.filter(
      item => item.payment_status === 'PAID',
    ).length;
    return { totalEmployees, totalSalary, pendingCount, paidCount };
  }, [salarySlipData]);

  const handleWriteCurrency = (value: number | string) =>
    writeCurrency(Number(value));

  const handleEmployeeChange = (
    selectedOption: SingleValue<SelectedOption>,
  ) => {
    setSelectedEmployee(selectedOption ? selectedOption.value : null);
  };

  const handleYearChange = (selectedOption: SingleValue<SelectedOption>) => {
    setSelectedYear(selectedOption ? selectedOption.value : null);
  };

  const handleMonthChange = (selectedOption: SingleValue<SelectedOption>) => {
    setSelectedMonth(selectedOption ? selectedOption.value : null);
  };
  const handleStatusChange = (selectedOption: SingleValue<SelectedOption>) => {
    setSelectedStatus(selectedOption ? selectedOption.value : null);
  }; // Filter data based on selections - data is already filtered by API
  const filteredData = salarySlipData?.data?.filter(item => {
    return (
      (!selectedEmployee ||
        item.employee_pkid?.toString() === selectedEmployee) &&
      // Year and month filtering is handled by API params
      (!selectedStatus || item.payment_status === selectedStatus)
    );
  }); // Employee options from employees API (not from slips)
  const employeeOptions = (whiteCollarEmployees || []).map(
    (emp: { pkid: number; fullname?: string; code?: string }) => ({
      value: emp.pkid.toString(),
      label: `${emp.fullname || 'Employee'} (${emp.code || emp.pkid})`,
    }),
  );
  const monthOptions = [
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
    { value: '4', label: 'April' },
    { value: '5', label: 'May' },
    { value: '6', label: 'June' },
    { value: '7', label: 'July' },
    { value: '8', label: 'August' },
    { value: '9', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
  ];
  // Build year options; prefer static window to avoid empty dropdown when no data
  const nowYear = new Date().getFullYear();
  const staticYearOptions = Array.from({ length: 5 }, (_, i) => {
    const y = (nowYear - 2 + i).toString();
    return { value: y, label: y };
  });
  const dynamicYearOptions = Array.from(
    new Set<string>(
      salarySlipData?.data
        ?.filter(item => item.period_year != null)
        .map(item => item.period_year.toString()) || [],
    ),
  )
    .sort()
    .map((year: string) => ({ value: year, label: year }));
  const yearOptions =
    dynamicYearOptions.length > 0 ? dynamicYearOptions : staticYearOptions;
  const statusOptions = [
    { value: 'CALCULATED', label: 'Calculated' },
    { value: 'APPROVED', label: 'Approved' },
    { value: 'PAID', label: 'Paid' },
    { value: 'CANCELLED', label: 'Cancelled' },
  ];

  const categoryOptions = [
    { value: 'ALL', label: 'All Categories' },
    { value: 'WHITE_COLLAR', label: '🏢 White Collar (Salaried)' },
    { value: 'BLUE_COLLAR', label: '🔧 Blue Collar (Hourly)' },
    { value: 'MANAGEMENT', label: '👔 Management' },
    { value: 'EXECUTIVE', label: '⭐ Executive' },
    { value: 'OUTSOURCE', label: '🔗 Outsource' },
  ];

  return (
    <div className='space-y-5'>
      {/* Enhanced Statistics Dashboard */}
      {statistics && (
        <div className='grid grid-cols-1 md:grid-cols-4 gap-4 mb-6'>
          <div className='bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-blue-100 text-sm'>White Collar Employees</p>
                <p className='text-2xl font-bold'>
                  {statistics.totalEmployees}
                </p>
              </div>
              <UserGroupIcon className='h-8 w-8 text-blue-200' />
            </div>
          </div>
          <div className='bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-green-100 text-sm'>Total Monthly Salary</p>
                <p className='text-2xl font-bold'>
                  {handleWriteCurrency(statistics.totalSalary)}
                </p>
              </div>
              <CurrencyDollarIcon className='h-8 w-8 text-green-200' />
            </div>
          </div>
          <div className='bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg p-4 text-white'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-orange-100 text-sm'>Pending Slips</p>
                <p className='text-2xl font-bold'>{statistics.pendingCount}</p>
              </div>
              <ClockIcon className='h-8 w-8 text-orange-200' />
            </div>
          </div>
          <div className='bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-purple-100 text-sm'>Paid Slips</p>
                <p className='text-2xl font-bold'>{statistics.paidCount}</p>
              </div>
              <ChartBarIcon className='h-8 w-8 text-purple-200' />
            </div>
          </div>
        </div>
      )}
      <div className='relative flex h-full flex-col gap-5'>
        {/* Enhanced Filter Section */}
        <div className='bg-white rounded-lg border p-4 shadow-sm'>
          <div className='flex items-center justify-between mb-4'>
            <h3 className='text-lg font-semibold text-gray-900 flex items-center'>
              🏢 White Collar Salary Slips
              <span className='ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full'>
                Monthly Salaried
              </span>
            </h3>
            <div className='flex flex-wrap gap-2'>
              <button
                onClick={handleGenerateBatchSalarySlips}
                className='inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                disabled={createBatchSalarySlipMutation.isPending}
              >
                <PlusIcon className='h-4 w-4 mr-1' />
                {createBatchSalarySlipMutation.isPending
                  ? 'Generating...'
                  : 'Generate Batch'}
              </button>
              <button
                onClick={handleGenerateSingleFromFilters}
                className='inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500'
                disabled={
                  createSalarySlipMutation.isPending || calculateSlip.isPending
                }
              >
                <PlusIcon className='h-4 w-4 mr-1' />
                {createSalarySlipMutation.isPending || calculateSlip.isPending
                  ? 'Processing...'
                  : 'Generate Single'}
              </button>
              <button
                onClick={handleExportPayroll}
                className='inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                disabled={exportPayrollMutation.isPending}
              >
                <DocumentArrowDownIcon className='h-4 w-4 mr-1' />
                {exportPayrollMutation.isPending
                  ? 'Exporting...'
                  : 'Export Excel'}
              </button>
            </div>
          </div>
          <div className='grid grid-cols-1 md:grid-cols-5 gap-4'>
            <div className='w-full'>
              <label className='mb-1 block font-medium text-gray-700'>
                Employee Category
              </label>
              <Select
                options={categoryOptions}
                value={categoryOptions.find(
                  opt => opt.value === selectedCategory,
                )}
                placeholder='Select Category'
                className='react-select-container'
                isDisabled
              />
            </div>
            <div className='w-full'>
              <label className='mb-1 block font-medium text-gray-700'>
                Employee
              </label>
              <Select
                options={employeeOptions}
                onChange={handleEmployeeChange}
                isClearable
                placeholder='Select Employee'
                className='react-select-container'
              />
            </div>
            <div className='w-full'>
              <label className='mb-1 block font-medium text-gray-700'>
                Month
              </label>
              <Select
                options={monthOptions}
                onChange={handleMonthChange}
                isClearable
                placeholder='Select Month'
                className='react-select-container'
              />
            </div>
            <div className='w-full'>
              <label className='mb-1 block font-medium text-gray-700'>
                Year
              </label>
              <Select
                options={yearOptions}
                onChange={handleYearChange}
                isClearable
                placeholder='Select Year'
                className='react-select-container'
              />
            </div>
            <div className='w-full'>
              <label className='mb-1 block font-medium text-gray-700'>
                Status
              </label>
              <Select
                options={statusOptions}
                onChange={handleStatusChange}
                isClearable
                placeholder='Select Status'
                className='react-select-container'
              />
            </div>
          </div>
        </div>
        {/* Enhanced Data Table with Category Visualization */}{' '}
        <div className='bg-white rounded-lg border shadow-sm'>
          <WhiteCollarSalarySlipTable
            data={filteredData || []}
            isLoading={isLoading}
            refetch={refetch}
            onGenerateSingle={handleGenerateSingleSalarySlip}
            onApprove={handleApproveSalarySlip}
            onPay={handlePaySalarySlip}
          />
        </div>
      </div>
    </div>
  );
};

export default ComponentsWhiteCollarSalarySlip;
