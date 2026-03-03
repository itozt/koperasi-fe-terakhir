'use client';

import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import 'dayjs/locale/id';

import { PeriodEnd } from '@/hooks/general_ledger/new/period_end/types';
import { useGetAllPeriodEnds } from '@/hooks/general_ledger/new/period_end/useGetAllPeriodEnds';

import { formatPeriod } from '@/helpers/utils/general_ledger/budget-period';

dayjs.locale('id');

const getPeriodEndStatusConfig = (status: string) => {
  switch (status) {
    case 'CLOSED':
      return {
        labelId: 'Tutup Buku',
        className: 'status-closed',
      };
    case 'LOCKED':
      return {
        labelId: 'Terkunci',
        className: 'status-closed',
      };
    case 'OPEN':
    default:
      return {
        labelId: 'Terbuka',
        className: 'status-open',
      };
  }
};

export default function PrintPeriodEndListPage() {
  const [isReady, setIsReady] = useState(false);

  const { data: response, isLoading } = useGetAllPeriodEnds({
    page: 1,
    limit: 1000,
    sort: 'period_year',
    order: 'desc',
  });

  const periodEnds: PeriodEnd[] = response?.data || [];

  useEffect(() => {
    if (!isLoading && response) {
      setIsReady(true);
      // Auto print after data loaded
      setTimeout(() => {
        window.print();
      }, 500);
    }
  }, [isLoading, response]);

  if (isLoading || !isReady) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <p>Memuat data...</p>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @page {
            size: A4 landscape;
            margin: 15mm;
          }
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            font-size: 10pt;
            color: #1a1a1a;
            background: white;
            line-height: 1.4;
          }
          .container {
            max-width: 100%;
            padding: 20px;
          }
          .header {
            text-align: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 3px solid #ea580c;
          }
          .header h1 {
            font-size: 18pt;
            font-weight: 700;
            color: #ea580c;
            margin-bottom: 5px;
          }
          .header p {
            font-size: 10pt;
            color: #666;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
          }
          thead th {
            background: #f5f5f5;
            border: 1px solid #ddd;
            padding: 10px 8px;
            text-align: left;
            font-size: 9pt;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #444;
          }
          tbody td {
            border: 1px solid #ddd;
            padding: 8px;
            font-size: 9pt;
          }
          tbody tr:nth-child(even) {
            background: #fafafa;
          }
          .mono {
            font-family: 'Consolas', 'Monaco', monospace;
          }
          .text-center {
            text-align: center;
          }
          .text-right {
            text-align: right;
          }
          .status-closed {
            background: #dcfce7;
            color: #166534;
            padding: 2px 8px;
            border-radius: 4px;
            font-size: 8pt;
            font-weight: 600;
          }
          .status-open {
            background: #fef3c7;
            color: #92400e;
            padding: 2px 8px;
            border-radius: 4px;
            font-size: 8pt;
            font-weight: 600;
          }
          .journal-link {
            color: #ea580c;
            font-family: 'Consolas', monospace;
            font-size: 8pt;
          }
          .footer {
            margin-top: 30px;
            padding-top: 15px;
            border-top: 1px solid #e5e5e5;
            display: flex;
            justify-content: space-between;
            font-size: 8pt;
            color: #666;
          }
          @media print {
            .no-print {
              display: none;
            }
          }
        `}</style>
      <div className='container'>
        <div className='header'>
          <h1>DAFTAR PROSES AKHIR BULAN</h1>
          <p>Period End Report</p>
        </div>

        <table>
          <thead>
            <tr>
              <th style={{ width: '5%' }}>No</th>
              <th style={{ width: '15%' }}>No. Transaksi</th>
              <th style={{ width: '15%' }}>Periode</th>
              <th style={{ width: '10%' }}>Status</th>
              <th style={{ width: '15%' }}>Jurnal Penyusutan</th>
              <th style={{ width: '15%' }}>Jurnal Revaluasi</th>
              <th style={{ width: '12%' }}>Tanggal Kunci</th>
              <th style={{ width: '13%' }}>Dibuat</th>
            </tr>
          </thead>
          <tbody>
            {periodEnds.map((pe: PeriodEnd, index: number) => {
              const statusConfig = getPeriodEndStatusConfig(pe.status);
              return (
                <tr key={pe.id}>
                  <td className='text-center'>{index + 1}</td>
                  <td className='mono'>{pe.transaction_number}</td>
                  <td>{formatPeriod(pe.period_year, pe.period_month)}</td>
                  <td className='text-center'>
                    <span className={statusConfig.className}>
                      {statusConfig.labelId}
                    </span>
                  </td>
                  <td className='journal-link'>
                    {pe.depreciation_journal_number || '-'}
                  </td>
                  <td className='journal-link'>
                    {pe.unrealized_journal_number || '-'}
                  </td>
                  <td>
                    {pe.lock_date
                      ? dayjs(pe.lock_date).format('DD MMM YYYY')
                      : '-'}
                  </td>
                  <td>{dayjs(pe.created_at).format('DD/MM/YYYY HH:mm')}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className='footer'>
          <span>Dicetak pada: {dayjs().format('DD MMMM YYYY HH:mm')}</span>
          <span>Total: {periodEnds.length} periode</span>
        </div>
      </div>
    </>
  );
}
