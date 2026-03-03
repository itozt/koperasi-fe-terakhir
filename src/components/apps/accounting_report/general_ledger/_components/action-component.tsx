import { File as FileIcon, Printer } from 'lucide-react';
import React, { Fragment } from 'react';
import { useSelector } from 'react-redux';

import { IRootState } from '@/store';
import { LedgerEntry } from '@/store/general_ledger/general_ledger';

interface ActionComponentProps {
  title?: string;
}

const ActionComponent = ({ title }: ActionComponentProps) => {
  const generalLedgerData = useSelector(
    (state: IRootState) => state.generalLedger.generalLedgerData,
  );
  const generalLedgerPeriod = useSelector(
    (state: IRootState) => state.generalLedger.period,
  );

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

      <div className='datatables pagination-padding px-5 font-serif text-black min-h-[500px]'>
        {/* Report Header */}
        <table className='w-full mb-8'>
          <thead>
            <tr className='align-top'>
              <td colSpan={3} className='text-center'>
                <h1 className='font-courier text-xl font-bold uppercase tracking-widest mb-1'>
                  ITS ERP Company
                </h1>
                <h2 className='font-arial text-2xl font-bold uppercase mb-2'>
                  Laporan Buku Besar (General Ledger)
                </h2>
                <p className='font-courier text-sm'>
                  Periode: {generalLedgerPeriod?.start_date ?? '-'} s/d{' '}
                  {generalLedgerPeriod?.end_date ?? '-'}
                </p>
                <p className='font-courier text-sm mt-1'>Mata Uang : IDR</p>
              </td>
            </tr>
          </thead>
        </table>

        {/* Main Data Table */}
        <div className='relative overflow-x-auto'>
          <table className='w-full text-left text-sm text-black border-collapse'>
            <thead className='uppercase font-bold text-black border-y-2 border-black'>
              <tr>
                <th key='date' scope='col' className='px-2 py-2 w-[100px]'>
                  Tanggal
                </th>
                <th key='code' scope='col' className='px-2 py-2 w-[120px]'>
                  Kode Jurnal
                </th>
                <th key='desc' scope='col' className='px-2 py-2'>
                  Keterangan
                </th>
                <th
                  key='debit'
                  scope='col'
                  className='px-2 py-2 text-right w-[120px]'
                >
                  Debit
                </th>
                <th
                  key='credit'
                  scope='col'
                  className='px-2 py-2 text-right w-[120px]'
                >
                  Kredit
                </th>
                <th
                  key='bal'
                  scope='col'
                  className='px-2 py-2 text-right w-[150px]'
                >
                  Saldo
                </th>
              </tr>
            </thead>
            <tbody>
              {generalLedgerData.map((item: LedgerEntry, index: number) => {
                const totalDebit = item.transactions.reduce(
                  (a, b) => a + (b.debit ?? 0),
                  0,
                );
                const totalCredit = item.transactions.reduce(
                  (a, b) => a + (b.credit ?? 0),
                  0,
                );
                return (
                  <Fragment key={`ledger-entry-${index}`}>
                    {/* Account Header Row */}
                    <tr className='bg-gray-100 font-bold'>
                      <td
                        colSpan={6}
                        className='px-2 py-2 border-b border-black'
                      >
                        <div className='flex justify-between items-center'>
                          <span>
                            {item.coa_number} - {item.coa_name}
                          </span>
                          <div className='font-mono text-xs'>
                            <span className='mr-4'>
                              Saldo Awal:{' '}
                              {item.opening_balance?.toLocaleString('id-ID')}
                            </span>
                            <span>[{item.normal_balance}]</span>
                          </div>
                        </div>
                      </td>
                    </tr>

                    {/* Transactions List */}
                    {item.transactions.length > 0 ? (
                      item.transactions.map((item2, index2: number) => {
                        const dateObj = new Date(item2.date);
                        const formattedDate = !isNaN(dateObj.getTime())
                          ? dateObj.toLocaleDateString('id-ID', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                            })
                          : item2.date;

                        return (
                          <tr
                            key={`transaction-${index}-${index2}`}
                            className='border-b border-gray-200 hover:bg-gray-50'
                          >
                            <td className='px-2 py-1 align-top'>
                              {formattedDate}
                            </td>
                            <td className='px-2 py-1 align-top'>
                              {item2.journal_code}
                            </td>
                            <td className='px-2 py-1 align-top max-w-[300px]'>
                              {item2.description || '-'}
                            </td>
                            <td className='px-2 py-1 text-right align-top font-mono'>
                              {item2.debit !== 0
                                ? item2.debit.toLocaleString('id-ID')
                                : '-'}
                            </td>
                            <td className='px-2 py-1 text-right align-top font-mono'>
                              {item2.credit !== 0
                                ? item2.credit.toLocaleString('id-ID')
                                : '-'}
                            </td>
                            <td
                              className={`px-2 py-1 text-right align-top font-mono font-bold ${item2.balance < 0 ? 'text-red-600' : ''}`}
                            >
                              {item2.balance.toLocaleString('id-ID')}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr className='border-b border-gray-200'>
                        <td
                          colSpan={6}
                          className='px-6 py-4 text-center italic text-gray-400'
                        >
                          - Tidak ada transaksi -
                        </td>
                      </tr>
                    )}

                    {/* Account Summary Footer */}
                    <tr className='border-b-2 border-black'>
                      <td
                        colSpan={3}
                        className='px-2 py-2 text-right font-bold italic'
                      >
                        Total Pergerakan & Saldo Akhir
                      </td>
                      <td className='px-2 py-2 text-right font-mono font-bold'>
                        {totalDebit !== 0
                          ? totalDebit?.toLocaleString('id-ID')
                          : '-'}
                      </td>
                      <td className='px-2 py-2 text-right font-mono font-bold'>
                        {totalCredit !== 0
                          ? totalCredit?.toLocaleString('id-ID')
                          : '-'}
                      </td>
                      <td
                        className={`px-2 py-2 text-right font-mono font-bold bg-gray-100 ${(item.closing_balance ?? 0) < 0 ? 'text-red-600' : ''}`}
                      >
                        {item.closing_balance?.toLocaleString('id-ID')}
                      </td>
                    </tr>

                    {/* Spacer */}
                    <tr>
                      <td colSpan={6} className='h-6'></td>
                    </tr>
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ActionComponent;
