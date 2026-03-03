import Image from 'next/image';
import React from 'react';

import RenderDataTable from '@/components/commons/data-tables';

type PersonalLogRow = {
  user_id: number;
  user_username: string;
  action: string;
  router: string;
  description: string;
  pkid: number;
  tenant_id: number;
  created_by: string;
  created_date: string;
  created_host: string;
  updated_by: string | null;
  updated_date: string | null;
  updated_host: string | null;
  is_deleted: boolean;
  deleted_by: string | null;
  deleted_date: string | null;
  deleted_host: string | null;
};

/**
 * Returns a badge with color for action log type (CREATE/UPDATE/DELETE/etc)
 * Includes ARIA label for accessibility.
 */
const actionBadge = (action: string) => {
  const color =
    action === 'CREATE'
      ? 'bg-primary/90 text-white'
      : action === 'UPDATE'
        ? 'bg-yellow-500/90 text-white'
        : action === 'DELETE'
          ? 'bg-red-500/90 text-white'
          : 'bg-neutral-300 text-neutral-800';
  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${color}`}
      aria-label={`Action: ${action}`}
    >
      {action}
    </span>
  );
};

/**
 * Activity log table, styled as card, uses RenderDataTable for paging/sorting/search.
 * - Table header styled
 * - Row hover highlight
 * - Action column uses badge
 * - Responsive: table scrolls on mobile
 * - Empty: friendly illustration
 */
const ActivityLogTable = ({ data }: { data: PersonalLogRow[] }) => {
  // Columns definition for RenderDataTable
  const cols = [
    { accessor: 'user_username', title: 'Username' },
    { accessor: 'router', title: 'Router' },
    { accessor: 'description', title: 'Description' },
    {
      accessor: 'action',
      title: 'Action',
      render: (row: PersonalLogRow) => actionBadge(row.action),
    },
  ];

  // If no data, show empty state
  if (!data?.length) {
    return (
      <div className='flex flex-col items-center justify-center py-12'>
        <Image
          src='/assets/images/empty-activity.svg'
          alt='Empty activity log'
          width={80}
          height={80}
        />
        <p className='mt-4 text-base text-neutral-500 font-medium'>
          No activities found for this profile.
        </p>
      </div>
    );
  }

  // Use RenderDataTable for paging/sorting/search, with styled columns
  return (
    <div className='overflow-x-auto'>
      <RenderDataTable
        title='Activity Log'
        data={data}
        columns={cols}
        // isLoading, refetch handled by parent
      />
    </div>
  );
};

export default ActivityLogTable;
