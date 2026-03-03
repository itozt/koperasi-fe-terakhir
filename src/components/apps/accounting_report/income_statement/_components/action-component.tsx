import { File as FileIcon, Printer } from 'lucide-react';
import React from 'react';
import { useSelector } from 'react-redux';

import { IRootState } from '@/store';

// Interface matching the new API structure
interface IncomeStatementAccount {
  coa_id: number;
  coa_number: string;
  coa_name: string;
  amount: string;
}

interface IncomeStatementData {
  period: string;
  revenue: IncomeStatementAccount[];
  total_revenue: string;
  expenses: IncomeStatementAccount[];
  total_expenses: string;
  net_income: string;
}

interface ActionComponentProps {
  title?: string;
}

const ActionComponent = ({ title }: ActionComponentProps) => {
  const incomeStatementData = useSelector(
    (state: IRootState) => state.incomeStatements.incomeStatementData,
  ) as unknown as IncomeStatementData;

  const formatCurrency = (value: string | number) => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '0';
    return num.toLocaleString('id-ID');
  };

  const renderSection = (
    title: string,
    accounts: IncomeStatementAccount[],
    total: string,
  ) => {
    return (
      <div className='mb-4'>
        <p className='font-bold uppercase mb-2 text-black'>{title}</p>

        {!accounts || accounts.length === 0 ? (
          <div className='text-center py-2 text-gray-500 italic text-sm mb-2'>
            - Tidak ada data -
          </div>
        ) : (
          <div className='mb-2 pl-4'>
            {accounts.map((account, idx) => (
              <div
                key={account.coa_id || idx}
                className='flex justify-between pl-4 mb-1 border-b border-dotted border-gray-300 pb-1 last:border-0 last:pb-0'
              >
                <div className='flex gap-4'>
                  <span className='text-xs font-mono text-gray-500 pt-1'>
                    {account.coa_number}
                  </span>
                  <span className='text-black'>{account.coa_name}</span>
                </div>
                <span className='text-black'>
                  {formatCurrency(account.amount)}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className='flex justify-between border-t border-black mt-2 pt-1 pl-8'>
          <span className='font-bold text-black italic'>Total {title}</span>
          <span className='font-bold text-black'>{formatCurrency(total)}</span>
        </div>
      </div>
    );
  };

  return (
    <div className='panel border-white-light px-0'>
      {/* Actions Header */}
      <div className='mb-5 flex flex-col gap-5 px-5 md:flex-row md:items-center print:hidden'>
        {title && <h2 className='text-xl font-semibold'>{title}</h2>}
        <div className='flex items-center gap-5 ltr:ml-auto rtl:mr-auto'>
          <div className='flex flex-wrap items-center gap-2'>
            <button type='button' className='btn btn-dark btn-sm'>
              <FileIcon className='h-4 w-4 mr-2' />
              Export CSV
            </button>
            <button type='button' className='btn btn-primary btn-sm'>
              <Printer className='h-4 w-4 mr-2' />
              Print
            </button>
          </div>
        </div>
      </div>

      {/* Report Container */}
      <div className='pagination-padding px-5 font-serif text-black min-h-[600px]'>
        {/* Report Header */}
        <table className='w-full mb-8'>
          <thead>
            <tr className='align-top'>
              <td colSpan={3} className='text-center'>
                <h1 className='font-courier text-xl font-bold uppercase tracking-widest mb-1'>
                  ITS ERP Company
                </h1>
                <h2 className='font-arial text-2xl font-bold uppercase mb-2'>
                  Laporan Laba Rugi
                </h2>
                <p className='font-courier text-sm'>
                  Periode: {incomeStatementData?.period || '-'}
                </p>
                <p className='font-courier text-sm mt-1'>Mata Uang : IDR</p>
              </td>
            </tr>
          </thead>
        </table>

        {/* Content Grid */}
        <div className='max-w-4xl mx-auto'>
          <div className='mb-6'>
            {renderSection(
              'Pendapatan',
              incomeStatementData?.revenue || [],
              incomeStatementData?.total_revenue || '0',
            )}
          </div>

          <div className='mb-6'>
            {renderSection(
              'Beban & Pengeluaran',
              incomeStatementData?.expenses || [],
              incomeStatementData?.total_expenses || '0',
            )}
          </div>

          {/* Net Income Summary */}
          <div className='mt-8 border-y-2 border-black py-4 bg-gray-50'>
            <div className='flex justify-between items-center px-4'>
              <span className='text-lg font-bold uppercase text-black'>
                Laba / (Rugi) Bersih
              </span>
              <span className='text-lg font-bold text-black'>
                {formatCurrency(incomeStatementData?.net_income)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActionComponent;
