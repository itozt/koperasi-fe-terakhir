import { File as FileIcon, Printer } from 'lucide-react';
import React from 'react';
import { useSelector } from 'react-redux';

import { IRootState } from '@/store';

// Interface matching the API structure
interface BalanceSheetAccount {
  coa_id: number;
  coa_number: string;
  coa_name: string;
  group_name: string;
  balance: string;
}

interface BalanceSheetData {
  as_of_date: string;
  assets: BalanceSheetAccount[];
  total_assets: string;
  liabilities: BalanceSheetAccount[];
  total_liabilities: string;
  equity: BalanceSheetAccount[];
  total_equity: string;
  is_balanced: boolean;
}

interface ActionComponentProps {
  title?: string;
}

const ActionComponent = ({ title }: ActionComponentProps) => {
  // Casting state to unknown first then to our expected type allowing flexibility if store types aren't updated yet
  const balanceSheetData = useSelector(
    (state: IRootState) => state.balanceSheets.balanceSheetData,
  ) as unknown as BalanceSheetData;

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return !isNaN(date.getTime())
      ? date.toLocaleDateString('id-ID', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        })
      : dateString;
  };

  const formatCurrency = (value: string | number) => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '0';
    return num.toLocaleString('id-ID'); // Standard accounting format
  };

  const renderSection = (
    title: string,
    accounts: BalanceSheetAccount[],
    total: string,
    isHeader: boolean = false,
  ) => {
    // Group accounts by group_name
    const grouped: Record<string, BalanceSheetAccount[]> = {};
    accounts?.forEach(acc => {
      const group = acc.group_name || 'Lain-lain';
      if (!grouped[group]) grouped[group] = [];
      grouped[group].push(acc);
    });

    return (
      <div className='mb-4'>
        {isHeader && (
          <p className='font-bold uppercase mb-2 underline decoration-1 underline-offset-2 text-black'>
            {title}
          </p>
        )}

        {Object.entries(grouped).map(([groupName, groupAccounts]) => (
          <div key={groupName} className='mb-2 pl-4'>
            <p className='font-bold text-black mb-1'>{groupName}</p>
            {groupAccounts.map((account, idx) => (
              <div
                key={idx}
                className='flex justify-between pl-4 mb-1 border-b border-dotted border-gray-300 pb-1 last:border-0 last:pb-0'
              >
                <span className='text-black'>{account.coa_name}</span>
                <span className='text-black'>
                  {formatCurrency(account.balance)}
                </span>
              </div>
            ))}
          </div>
        ))}

        <div className='flex justify-between border-t border-black mt-2 pt-1 pl-4'>
          <span className='font-bold text-black'>Total {title}</span>
          <span className='font-bold text-black'>{formatCurrency(total)}</span>
        </div>
      </div>
    );
  };

  return (
    <div className='panel border-white-light px-0'>
      {/* Utility Buttons */}
      <div className='mb-5 flex flex-col gap-5 px-5 md:flex-row md:items-center print:hidden'>
        {title && <h2 className='text-xl font-semibold'>{title}</h2>}
        <div className='flex items-center gap-5 ltr:ml-auto rtl:mr-auto'>
          <div className='flex flex-wrap items-center gap-2'>
            <button type='button' className='btn btn-dark btn-sm'>
              <FileIcon className='h-4 w-4 mr-2' />
              Bulk Insert
            </button>
            <button type='button' className='btn btn-success btn-sm'>
              <FileIcon className='h-4 w-4 mr-2' />
              CSV
            </button>
            <button type='button' className='btn btn-info btn-sm'>
              <FileIcon className='h-4 w-4 mr-2' />
              TXT
            </button>
            <button type='button' className='btn btn-primary btn-sm'>
              <Printer className='h-4 w-4 mr-2' />
              Print
            </button>
          </div>
        </div>
      </div>

      <div className='pagination-padding px-5 font-serif text-black'>
        {/* Classic Header */}
        <table className='w-full mb-8'>
          <thead>
            <tr className='align-top'>
              <td colSpan={3} className='text-center'>
                <h1 className='font-courier text-xl font-bold uppercase tracking-widest mb-1'>
                  ITS ERP Company
                </h1>
                <h2 className='font-arial text-2xl font-bold uppercase mb-2'>
                  Laporan Posisi Keuangan (Neraca)
                </h2>
                <p className='font-courier text-sm'>
                  Per Tanggal {formatDate(balanceSheetData?.as_of_date)}
                </p>
                <p className='font-courier text-sm mt-1'>Mata Uang : IDR</p>
              </td>
            </tr>
          </thead>
        </table>

        {/* Content - Two Columns for Assets vs Liab+Equity */}
        <div className='grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8'>
          {/* Left Side: Assets */}
          <div>
            {renderSection(
              'Aset',
              balanceSheetData?.assets || [],
              balanceSheetData?.total_assets || '0',
              true,
            )}

            {/* Grand Total Asset */}
            <div className='flex justify-between border-y-2 border-black py-2 mt-8 bg-gray-50'>
              <span className='font-bold uppercase text-black'>Total Aset</span>
              <span className='font-bold text-black'>
                {formatCurrency(balanceSheetData?.total_assets || '0')}
              </span>
            </div>
          </div>

          {/* Right Side: Liabilities & Equity */}
          <div>
            {renderSection(
              'Liabilitas',
              balanceSheetData?.liabilities || [],
              balanceSheetData?.total_liabilities || '0',
              true,
            )}

            <div className='mt-8'>
              {renderSection(
                'Ekuitas',
                balanceSheetData?.equity || [],
                balanceSheetData?.total_equity || '0',
                true,
              )}
            </div>

            {/* Grand Total Liab + Equity */}
            <div className='flex justify-between border-y-2 border-black py-2 mt-8 bg-gray-50'>
              <span className='font-bold uppercase text-black'>
                Total Liabilitas & Ekuitas
              </span>
              {(() => {
                const total =
                  parseFloat(balanceSheetData?.total_liabilities || '0') +
                  parseFloat(balanceSheetData?.total_equity || '0');
                return (
                  <span className='font-bold text-black'>
                    {formatCurrency(total)}
                  </span>
                );
              })()}
            </div>

            {/* Balance Check */}
            <div className='mt-2 text-right'>
              <span
                className={`text-xs font-bold uppercase ${balanceSheetData?.is_balanced ? 'text-black' : 'text-red-500'}`}
              >
                {balanceSheetData?.is_balanced
                  ? '[ Balanced ]'
                  : '[ Unbalanced ]'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActionComponent;
