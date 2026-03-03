'use client';

import dayjs from 'dayjs';
import { use, useEffect, useState } from 'react';
import 'dayjs/locale/id';

import { useGetPeriodEndById } from '@/hooks/general_ledger/new/period_end/useGetPeriodEndById';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';
import { formatPeriod } from '@/helpers/utils/general_ledger/budget-period';

dayjs.locale('id');

interface Props {
  params: Promise<{ id: string }>;
}

const getPeriodEndStatusConfig = (status: string) => {
  switch (status) {
    case 'CLOSED':
      return { labelId: 'Tutup Buku', className: 'status-closed' };
    case 'LOCKED':
      return { labelId: 'Terkunci', className: 'status-closed' };
    case 'OPEN':
    default:
      return { labelId: 'Terbuka', className: 'status-open' };
  }
};

export default function PrintPeriodEndDetailPage({ params }: Props) {
  const [isReady, setIsReady] = useState(false);
  const { id: idParam } = use(params);
  const id = parseInt(idParam);

  const { data: response, isLoading } = useGetPeriodEndById(id, true);
  const periodEnd = response?.data;

  useEffect(() => {
    if (!isLoading && periodEnd) {
      setIsReady(true);
      // Auto print after data loaded
      setTimeout(() => {
        window.print();
      }, 500);
    }
  }, [isLoading, periodEnd]);

  if (isLoading || !isReady) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <p>Memuat data...</p>
      </div>
    );
  }

  if (!periodEnd) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <h2>Data tidak ditemukan</h2>
      </div>
    );
  }

  const statusConfig = getPeriodEndStatusConfig(periodEnd.status);
  const depreciationJournal = periodEnd.depreciation_journal;
  const unrealizedJournal = periodEnd.unrealized_journal;

  return (
    <>
      <style>{`
        @page {
            size: A4 portrait;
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
            line-height: 1.5;
          }
          .container {
            max-width: 100%;
            padding: 20px;
          }
          .header {
            text-align: center;
            margin-bottom: 25px;
            padding-bottom: 15px;
            border-bottom: 3px solid #ea580c;
          }
          .header h1 {
            font-size: 18pt;
            font-weight: 700;
            color: #ea580c;
            margin-bottom: 5px;
          }
          .header .subtitle {
            font-size: 14pt;
            font-weight: 600;
            color: #1a1a1a;
          }
          .header .period {
            font-size: 11pt;
            color: #666;
            margin-top: 5px;
          }
          .info-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 15px;
            margin-bottom: 25px;
            background: #f9fafb;
            padding: 15px;
            border-radius: 8px;
            border: 1px solid #e5e7eb;
          }
          .info-item label {
            display: block;
            font-size: 8pt;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #6b7280;
            margin-bottom: 3px;
          }
          .info-item span {
            font-size: 10pt;
            font-weight: 600;
            color: #1f2937;
          }
          .mono {
            font-family: 'Consolas', 'Monaco', monospace;
          }
          .section {
            margin-bottom: 25px;
            page-break-inside: avoid;
          }
          .section-title {
            font-size: 11pt;
            font-weight: 700;
            color: #374151;
            margin-bottom: 10px;
            padding-bottom: 8px;
            border-bottom: 2px solid #e5e7eb;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .section-title.depreciation {
            border-color: #ea580c;
            color: #ea580c;
          }
          .section-title.revaluation {
            border-color: #2563eb;
            color: #2563eb;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            }
          thead th {
            background: #f3f4f6;
            border: 1px solid #d1d5db;
            padding: 8px;
            text-align: left;
            font-size: 8pt;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #4b5563;
          }
          tbody td {
            border: 1px solid #d1d5db;
            padding: 8px;
            font-size: 9pt;
          }
          tbody tr:nth-child(even) {
            background: #f9fafb;
          }
          .text-right {
            text-align: right;
          }
          .total-row {
            background: #f3f4f6 !important;
            font-weight: 700;
          }
          .empty-state {
            text-align: center;
            padding: 20px;
            background: #f9fafb;
            border: 2px dashed #d1d5db;
            border-radius: 8px;
            color: #6b7280;
          }
          .footer {
            margin-top: 30px;
            padding-top: 15px;
            border-top: 1px solid #e5e7eb;
            display: flex;
            justify-content: space-between;
            font-size: 8pt;
            color: #6b7280;
          }
          .status-badge {
            display: inline-block;
            padding: 3px 10px;
            border-radius: 4px;
            font-size: 9pt;
            font-weight: 600;
          }
          .status-closed {
            background: #dcfce7;
            color: #166534;
          }
          .status-open {
            background: #fef3c7;
            color: #92400e;
          }
          @media print {
            .no-print {
              display: none;
            }
          }
        `}</style>
      <div className='container'>
        {/* Header */}
        <div className='header'>
          <h1>PROSES AKHIR BULAN</h1>
          <div className='subtitle'>{periodEnd.transaction_number || '-'}</div>
          <div className='period'>
            {formatPeriod(periodEnd.period_year, periodEnd.period_month)}
          </div>
        </div>

        {/* Info Grid */}
        <div className='info-grid'>
          <div className='info-item'>
            <label>No. Transaksi</label>
            <span className='mono'>{periodEnd.transaction_number || '-'}</span>
          </div>
          <div className='info-item'>
            <label>Periode</label>
            <span>
              {formatPeriod(periodEnd.period_year, periodEnd.period_month)}
            </span>
          </div>
          <div className='info-item'>
            <label>Status</label>
            <span
              className={`status-badge ${periodEnd.status === 'CLOSED' ? 'status-closed' : 'status-open'}`}
            >
              {statusConfig.labelId}
            </span>
          </div>
          <div className='info-item'>
            <label>Tanggal Kunci</label>
            <span>
              {periodEnd.lock_date
                ? dayjs(periodEnd.lock_date).format('DD MMMM YYYY')
                : '-'}
            </span>
          </div>
          <div className='info-item'>
            <label>Dibuat Pada</label>
            <span>
              {dayjs(periodEnd.created_at).format('DD MMM YYYY HH:mm')}
            </span>
          </div>
          <div className='info-item'>
            <label>Jurnal Penyusutan</label>
            <span className='mono'>
              {periodEnd.depreciation_journal_number || '-'}
            </span>
          </div>
        </div>

        {/* Depreciation Journal Section */}
        <div className='section'>
          <div className='section-title depreciation'>
            Jurnal Penyusutan (PED)
          </div>
          {depreciationJournal ? (
            <>
              <p style={{ marginBottom: '10px', color: '#6b7280' }}>
                {depreciationJournal.description}
              </p>
              <table>
                <thead>
                  <tr>
                    <th style={{ width: '10%' }}>Kode Akun</th>
                    <th style={{ width: '40%' }}>Nama Akun</th>
                    <th style={{ width: '25%' }} className='text-right'>
                      Debit
                    </th>
                    <th style={{ width: '25%' }} className='text-right'>
                      Kredit
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {depreciationJournal.details?.map(detail => (
                    <tr key={detail.id}>
                      <td className='mono'>
                        {detail.account?.account_no || '-'}
                      </td>
                      <td>{detail.account?.name || '-'}</td>
                      <td className='text-right mono'>
                        {Number(detail.debit_amount) > 0
                          ? formatNumberDisplay(detail.debit_amount)
                          : '-'}
                      </td>
                      <td className='text-right mono'>
                        {Number(detail.credit_amount) > 0
                          ? formatNumberDisplay(detail.credit_amount)
                          : '-'}
                      </td>
                    </tr>
                  ))}
                  <tr className='total-row'>
                    <td colSpan={2} className='text-right'>
                      Total
                    </td>
                    <td className='text-right mono'>
                      {formatNumberDisplay(depreciationJournal.total_debit)}
                    </td>
                    <td className='text-right mono'>
                      {formatNumberDisplay(depreciationJournal.total_credit)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </>
          ) : (
            <div className='empty-state'>
              Tidak ada jurnal penyusutan untuk periode ini
            </div>
          )}
        </div>

        {/* Revaluation Journal Section */}
        <div className='section'>
          <div className='section-title revaluation'>
            Jurnal Revaluasi Kurs (PEU)
          </div>
          {unrealizedJournal ? (
            <>
              <p style={{ marginBottom: '10px', color: '#6b7280' }}>
                {unrealizedJournal.description}
              </p>
              <table>
                <thead>
                  <tr>
                    <th style={{ width: '10%' }}>Kode Akun</th>
                    <th style={{ width: '40%' }}>Nama Akun</th>
                    <th style={{ width: '25%' }} className='text-right'>
                      Debit
                    </th>
                    <th style={{ width: '25%' }} className='text-right'>
                      Kredit
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {unrealizedJournal.details?.map(detail => (
                    <tr key={detail.id}>
                      <td className='mono'>
                        {detail.account?.account_no || '-'}
                      </td>
                      <td>{detail.account?.name || '-'}</td>
                      <td className='text-right mono'>
                        {Number(detail.debit_amount) > 0
                          ? formatNumberDisplay(detail.debit_amount)
                          : '-'}
                      </td>
                      <td className='text-right mono'>
                        {Number(detail.credit_amount) > 0
                          ? formatNumberDisplay(detail.credit_amount)
                          : '-'}
                      </td>
                    </tr>
                  ))}
                  <tr className='total-row'>
                    <td colSpan={2} className='text-right'>
                      Total
                    </td>
                    <td className='text-right mono'>
                      {formatNumberDisplay(unrealizedJournal.total_debit)}
                    </td>
                    <td className='text-right mono'>
                      {formatNumberDisplay(unrealizedJournal.total_credit)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </>
          ) : (
            <div className='empty-state'>
              Tidak ada jurnal revaluasi kurs untuk periode ini
            </div>
          )}
        </div>

        {/* Footer */}
        <div className='footer'>
          <span>Dicetak pada: {dayjs().format('DD MMMM YYYY HH:mm')}</span>
          <span>ERP System - General Ledger Module</span>
        </div>
      </div>
    </>
  );
}
