import { Eye as IconEye } from 'lucide-react';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';

import {
  BluePresenceMonthlySummaryRow,
  useGetPresenceBlueMonthlySummary,
} from '@/hooks/hrm/presence_blue/useGetPresenceBlueMonthlySummary';

import RenderHRMDataTable from '@/components/commons/hrm-data-tables';

// Extend API row to satisfy MyData index signature and include pkid for default detail link
type BluePresenceRowData = (BluePresenceMonthlySummaryRow & {
  [key: string]: unknown;
}) & { pkid: number };

const months = Array.from({ length: 12 }, (_, i) => ({
  value: i + 1,
  label: new Date(0, i).toLocaleString('id-ID', { month: 'long' }),
}));
const years = Array.from({ length: 5 }, (_, i) => ({
  value: new Date().getFullYear() - 2 + i,
  label: String(new Date().getFullYear() - 2 + i),
}));

const PresenceBlueTable: React.FC = () => {
  const now = new Date();
  const [month, setMonth] = useState<number>(now.getMonth() + 1);
  const [year, setYear] = useState<number>(now.getFullYear());

  const { data, isLoading, isError, refetch } =
    useGetPresenceBlueMonthlySummary(month, year, true);
  const rows = useMemo(() => {
    const base = (data?.data ?? []) as BluePresenceMonthlySummaryRow[];
    return base.map(r => ({
      ...r,
      pkid: r.employee_pkid,
    })) as BluePresenceRowData[];
  }, [data]);

  const columns = [
    { accessor: 'pkid', title: 'ID' },
    {
      accessor: 'employee_name',
      title: 'Employee',
      render: (row: BluePresenceRowData) => (
        <div>
          <div className='font-medium'>{row.employee_name}</div>
          <div className='text-sm text-gray-500'>ID: {row.employee_pkid}</div>
        </div>
      ),
    },
    {
      accessor: 'work_hour',
      title: 'Work Hours',
      render: (row: BluePresenceRowData) =>
        (row.work_hour as number).toFixed(2),
    },
    {
      accessor: 'penalty_hour',
      title: 'Penalty Hours',
      render: (row: BluePresenceRowData) =>
        (row.penalty_hour as number).toFixed(2),
    },
    {
      accessor: 'actions',
      title: 'Actions',
      render: (row: BluePresenceRowData) => (
        <Link
          href={`/hrm/work_time/presence_blue_operational/${row.employee_pkid}?month=${month}&year=${year}`}
          className='p-1 text-gray-600 hover:text-gray-800 transition-colors'
          title='View Detail'
        >
          <IconEye className='w-4 h-4' />
        </Link>
      ),
    },
  ];

  return (
    <div className='space-y-4'>
      <div>
        <h2 className='text-2xl font-bold'>Presensi Karyawan Kerah Biru</h2>
        <p className='text-gray-500'>
          Ringkasan jam kerja per karyawan per bulan
        </p>
      </div>
      <div className='flex gap-3'>
        <select
          className='form-select w-48'
          value={month}
          onChange={e => setMonth(parseInt(e.target.value))}
        >
          {months.map(m => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
        <select
          className='form-select w-32'
          value={year}
          onChange={e => setYear(parseInt(e.target.value))}
        >
          {years.map(y => (
            <option key={y.value} value={y.value}>
              {y.label}
            </option>
          ))}
        </select>
      </div>

      <RenderHRMDataTable<BluePresenceRowData>
        title='Blue Collar Presence Summary'
        data={rows}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        columns={columns as any}
        isLoading={isLoading}
        refetch={refetch}
        hide_columns={[]}
      />

      {isError && <div className='text-red-600 text-sm'>Gagal memuat data</div>}
    </div>
  );
};

export default PresenceBlueTable;
