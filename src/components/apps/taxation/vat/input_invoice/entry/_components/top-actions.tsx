'use client';

import {
  Download as IconDownload,
  Printer as IconPrinter,
  RefreshCw as IconRefresh,
  Trash2 as IconTrashLines,
} from 'lucide-react';
import React from 'react';

import IconBtn from '../../../../../../buttons/icon-btn';

interface TopActionsProps<T> {
  openCreate: () => void;
  removeRows: (rows: T[]) => void;
  selectedRows: T[];
  syncFromPurchase: () => Promise<void>;
  downloadCSV: () => void;
  handlePrint: () => void;
}

const TopActions = <T,>(props: TopActionsProps<T>) => {
  const {
    openCreate,
    removeRows,
    selectedRows,
    syncFromPurchase,
    downloadCSV,
    handlePrint,
  } = props;
  return (
    <div className='flex flex-wrap gap-3 mt-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700'>
      <button className='btn btn-primary btn-sm' onClick={openCreate}>
        Create Entry
      </button>
      <IconBtn
        title='Sync from Purchase'
        onClick={async () => {
          await syncFromPurchase();
        }}
      >
        <IconRefresh className='h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400' />
      </IconBtn>
      <IconBtn title='Remove Selected' onClick={() => removeRows(selectedRows)}>
        <IconTrashLines className='h-5 w-5 text-rose-600' />
      </IconBtn>
      <IconBtn title='Download CSV' onClick={downloadCSV}>
        <IconDownload className='h-5 w-5 text-rose-600' />
      </IconBtn>
      <IconBtn title='Print' onClick={handlePrint}>
        <IconPrinter className='h-5 w-5' />
      </IconBtn>
    </div>
  );
};

export default TopActions;
