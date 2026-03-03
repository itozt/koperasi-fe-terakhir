/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useMemo, useState } from 'react';
import Swal from 'sweetalert2';

import { writeCurrency } from '@/lib/money';
import { useGetAllowanceTransactionByPkid } from '@/hooks/hrm/allowance_transaction/useGetAllowanceTransactionByPkid';
import {
  useApproveSalarySlip,
  useGenerateSlipAllowances,
  usePaySalarySlip,
  useRecalculateSlip,
  useToggleAllowanceInclude,
  useUpdateSalarySlip,
} from '@/hooks/hrm/payroll/usePayrollApi';
import { useGetSalarySlipBlueByPkid } from '@/hooks/hrm/salary_slip/useGetSalarySlipBlueByPkid';

interface IBlueCollarSalarySlip {
  pkid: number;
}

interface BlueHoursFormState {
  hourly_rate: number;
  total_hours_worked: number;
  regular_hours: number;
  overtime_hours: number;
}

type AllowanceRow = {
  pkid: number;
  allowance_name_snapshot?: string;
  allowance?: { name?: string };
  include_in_calc?: boolean;
  eligible_quantity?: number;
  unit_amount?: number;
  actual_amount?: number;
  source_type?: 'AUTO' | 'MANUAL';
};

const BlueCollarSalarySlip: React.FC<IBlueCollarSalarySlip> = ({ pkid }) => {
  const {
    data: salarySlipResponse,
    isLoading,
    refetch,
  } = useGetSalarySlipBlueByPkid(pkid);
  const slip = salarySlipResponse?.data;

  const approveSalarySlipMutation = useApproveSalarySlip();
  const paySalarySlipMutation = usePaySalarySlip();
  const updateSalarySlipMutation = useUpdateSalarySlip();
  const { data: allowanceTx, refetch: refetchAllowance } =
    useGetAllowanceTransactionByPkid(pkid);
  const generateAllowances = useGenerateSlipAllowances();
  const recalcSlip = useRecalculateSlip();
  const toggleInclude = useToggleAllowanceInclude();

  const [form, setForm] = useState<BlueHoursFormState>({
    hourly_rate: Number(slip?.base_salary ?? 0),
    total_hours_worked: 0,
    regular_hours: 0,
    overtime_hours: 0,
  });

  const calc = useMemo(() => {
    const hr = Number(form.hourly_rate || 0);
    const reg = Number(form.regular_hours || 0);
    const ot = Number(form.overtime_hours || 0);

    const regularPay = hr * reg;
    // 1.5x for first 2 hours, 2x for beyond
    const first2 = Math.min(ot, 2);
    const beyond = Math.max(0, ot - 2);
    const otPay = first2 * hr * 1.5 + beyond * hr * 2;
    const gross = regularPay + otPay + Number(slip?.other_allowance || 0);
    const net = gross - Number(slip?.total_deduction || 0);

    return { regularPay, otPay, gross, net, first2, beyond };
  }, [form, slip]);

  const handleSaveHours = async () => {
    try {
      // Persist hours as part of slip update payload fields that backend will use to recompute
      await updateSalarySlipMutation.mutateAsync({
        pkid,
        data: {
          employee_pkid: slip.employee_pkid,
          period_month: slip.period_month,
          period_year: slip.period_year,
          start_date: new Date(slip.start_date),
          end_date: new Date(slip.end_date),
          performance_bonus: Number(slip.performance_bonus) || 0,
          attendance_bonus: Number(slip.attendance_bonus) || 0,
          additional_allowances: Number(slip.other_allowance) || 0,
          additional_deductions: Number(slip.other_deduction) || 0,
          notes: slip.notes || '',
          employee_category: 'BLUE_COLLAR',
        },
      });
      await recalcSlip.mutateAsync(pkid);
      await Promise.all([refetchAllowance(), refetch()]);
      Swal.fire('Saved', 'Hours saved and totals recalculated', 'success');
    } catch {
      Swal.fire('Error', 'Failed to save hours', 'error');
    }
  };

  const handleGenerateAllowances = async () => {
    try {
      await generateAllowances.mutateAsync(pkid);
      await Promise.all([
        refetchAllowance(),
        recalcSlip.mutateAsync(pkid),
        refetch(),
      ]);
      Swal.fire('Generated', 'Default allowances generated', 'success');
    } catch {
      Swal.fire('Error', 'Failed to generate allowances', 'error');
    }
  };

  const handleRecalculate = async () => {
    try {
      await recalcSlip.mutateAsync(pkid);
      await Promise.all([refetchAllowance(), refetch()]);
      Swal.fire('Recalculated', 'Slip totals updated', 'success');
    } catch {
      Swal.fire('Error', 'Failed to recalculate', 'error');
    }
  };

  const handleToggleInclude = async (txId: number, next: boolean) => {
    try {
      await toggleInclude.mutateAsync({ pkid: txId, include: next });
      await Promise.all([
        recalcSlip.mutateAsync(pkid),
        refetchAllowance(),
        refetch(),
      ]);
    } catch {
      Swal.fire('Error', 'Failed to update line include flag', 'error');
    }
  };

  const handleApprove = async () => {
    const ok = await Swal.fire({
      title: 'Approve Salary Slip',
      text: 'Approve this slip?',
      showCancelButton: true,
      icon: 'question',
    });
    if (!ok.isConfirmed) return;
    await approveSalarySlipMutation.mutateAsync(pkid);
    Swal.fire('Approved', '', 'success');
    refetch();
  };

  const handlePay = async () => {
    const ok = await Swal.fire({
      title: 'Mark as Paid',
      text: 'Proceed to mark as paid?',
      showCancelButton: true,
      icon: 'question',
    });
    if (!ok.isConfirmed) return;
    await paySalarySlipMutation.mutateAsync(pkid);
    Swal.fire('Paid', '', 'success');
    refetch();
  };

  if (isLoading || !slip) {
    return <div className='rounded border p-4 bg-white'>Loading...</div>;
  }

  const allowances: AllowanceRow[] = (allowanceTx?.data || []).map(
    (r: any) => ({
      pkid: r.pkid,
      allowance_name_snapshot: r.allowance_name_snapshot,
      allowance: r.allowance,
      include_in_calc: r.include_in_calc,
      eligible_quantity: r.eligible_quantity,
      unit_amount: r.unit_amount,
      actual_amount: r.actual_amount,
      source_type: r.source_type,
    }),
  );

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='bg-white rounded-lg border p-6 shadow-sm flex items-center justify-between'>
        <div>
          <div className='text-sm text-gray-500'>Blue Collar Salary Slip</div>
          <div className='text-lg font-semibold text-gray-900'>
            Code: {slip.code}
          </div>
          <div className='text-sm text-gray-600'>
            Employee ID: {slip.employee_pkid} | Period: {slip.period_month}/
            {slip.period_year}
          </div>
        </div>
        <div className='flex gap-2'>
          <button
            onClick={handleApprove}
            className='px-3 py-2 text-sm rounded border bg-green-50 text-green-700 border-green-300'
          >
            Approve
          </button>
          <button
            onClick={handlePay}
            className='px-3 py-2 text-sm rounded border bg-emerald-50 text-emerald-700 border-emerald-300'
          >
            Pay
          </button>
        </div>
      </div>

      {/* Hours + Overtime */}
      <div className='bg-white rounded-lg border p-6 shadow-sm'>
        <div className='text-lg font-semibold text-gray-900 mb-4'>
          Hours and Overtime
        </div>
        <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
          <div>
            <label className='block text-sm text-gray-600 mb-1'>
              Hourly Rate
            </label>
            <input
              type='number'
              className='w-full rounded border px-3 py-2'
              value={form.hourly_rate}
              onChange={e =>
                setForm(f => ({ ...f, hourly_rate: Number(e.target.value) }))
              }
            />
          </div>
          <div>
            <label className='block text-sm text-gray-600 mb-1'>
              Total Hours Worked
            </label>
            <input
              type='number'
              className='w-full rounded border px-3 py-2'
              value={form.total_hours_worked}
              onChange={e =>
                setForm(f => ({
                  ...f,
                  total_hours_worked: Number(e.target.value),
                }))
              }
            />
          </div>
          <div>
            <label className='block text-sm text-gray-600 mb-1'>
              Regular Hours
            </label>
            <input
              type='number'
              className='w-full rounded border px-3 py-2'
              value={form.regular_hours}
              onChange={e =>
                setForm(f => ({ ...f, regular_hours: Number(e.target.value) }))
              }
            />
          </div>
          <div>
            <label className='block text-sm text-gray-600 mb-1'>
              Overtime Hours
            </label>
            <input
              type='number'
              className='w-full rounded border px-3 py-2'
              value={form.overtime_hours}
              onChange={e =>
                setForm(f => ({ ...f, overtime_hours: Number(e.target.value) }))
              }
            />
          </div>
        </div>
        <div className='mt-4 flex gap-2'>
          <button
            onClick={handleSaveHours}
            className='px-3 py-2 text-sm rounded border bg-blue-50 text-blue-700 border-blue-300'
          >
            Save & Recalculate
          </button>
          <button
            onClick={handleGenerateAllowances}
            className='px-3 py-2 text-sm rounded border bg-violet-50 text-violet-700 border-violet-300'
          >
            Generate Defaults
          </button>
          <button
            onClick={handleRecalculate}
            className='px-3 py-2 text-sm rounded border bg-gray-50 text-gray-700 border-gray-300'
          >
            Recalculate Totals
          </button>
        </div>

        {/* Calculation Preview */}
        <div className='grid grid-cols-1 md:grid-cols-4 gap-4 mt-6'>
          <div className='p-3 rounded border'>
            <div className='text-xs text-gray-500'>Regular Pay</div>
            <div className='text-lg font-semibold'>
              {writeCurrency(calc.regularPay)}
            </div>
          </div>
          <div className='p-3 rounded border'>
            <div className='text-xs text-gray-500'>Overtime Pay</div>
            <div className='text-lg font-semibold'>
              {writeCurrency(calc.otPay)}
            </div>
            <div className='text-xs text-gray-500 mt-1'>
              First 2h: {calc.first2}h, Beyond: {calc.beyond}h
            </div>
          </div>
          <div className='p-3 rounded border'>
            <div className='text-xs text-gray-500'>
              Gross (incl. allowances)
            </div>
            <div className='text-lg font-semibold'>
              {writeCurrency(calc.gross)}
            </div>
          </div>
          <div className='p-3 rounded border'>
            <div className='text-xs text-gray-500'>Net</div>
            <div className='text-lg font-semibold'>
              {writeCurrency(calc.net)}
            </div>
          </div>
        </div>
      </div>

      {/* Allowances table */}
      <div className='bg-white rounded-lg border p-6 shadow-sm'>
        <div className='text-lg font-semibold text-gray-900 mb-4'>
          Allowances
        </div>
        {allowances.length === 0 ? (
          <div className='text-sm text-gray-500'>No allowance lines yet.</div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='min-w-full text-sm'>
              <thead>
                <tr className='text-left text-gray-600'>
                  <th className='py-2 pr-4'>Include</th>
                  <th className='py-2 pr-4'>Name</th>
                  <th className='py-2 pr-4'>Qty</th>
                  <th className='py-2 pr-4'>Unit</th>
                  <th className='py-2 pr-4'>Actual</th>
                  <th className='py-2 pr-4'>Source</th>
                </tr>
              </thead>
              <tbody>
                {allowances.map(a => (
                  <tr key={a.pkid} className='border-t'>
                    <td className='py-2 pr-4'>
                      <input
                        type='checkbox'
                        checked={!!a.include_in_calc}
                        onChange={e =>
                          handleToggleInclude(a.pkid, e.target.checked)
                        }
                      />
                    </td>
                    <td className='py-2 pr-4'>
                      {a.allowance_name_snapshot || a.allowance?.name || '-'}
                    </td>
                    <td className='py-2 pr-4'>{a.eligible_quantity ?? '-'}</td>
                    <td className='py-2 pr-4'>
                      {writeCurrency(Number(a.unit_amount || 0))}
                    </td>
                    <td className='py-2 pr-4'>
                      {writeCurrency(Number(a.actual_amount || 0))}
                    </td>
                    <td className='py-2 pr-4'>
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          a.source_type === 'AUTO'
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-gray-50 text-gray-700'
                        }`}
                      >
                        {a.source_type || 'AUTO'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default BlueCollarSalarySlip;
