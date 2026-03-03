'use client';

import React, { useEffect, useMemo, useState } from 'react';

type InvStatus = 'DRAFT' | 'POSTED' | 'CANCELLED';

interface MinimalInv {
  id: string;
  invoice_number: string;
  customer_name: string;
  // prefer primitive upload_status when available; keep legacy status_id for compatibility
  upload_status?: InvStatus | string | null;
  status_id?: InvStatus;
  // newly returned from backend dropdown
  serial_id?: string | null;
}

interface Props {
  invoices: MinimalInv[];
  selectedInvoiceId: string;
  onChangeInvoice: (id: string) => void;
  isLoading?: boolean;
}

const InvoiceSelector: React.FC<Props> = ({
  invoices,
  selectedInvoiceId,
  onChangeInvoice,
  isLoading,
}) => {
  // Default to showing only drafts per requirements
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState<
    'ALL' | InvStatus
  >('DRAFT');

  const invoiceOptions = useMemo(() => {
    return invoices.map(i => {
      const raw = (i.upload_status ?? i.status_id) as string | undefined;
      const valid =
        raw === 'DRAFT' || raw === 'POSTED' || raw === 'CANCELLED'
          ? raw
          : 'DRAFT';
      return {
        id: i.id,
        label: `${i.invoice_number} — ${i.customer_name} (${valid})`,
        serial_id: i.serial_id ?? null,
      };
    });
  }, [invoices]);

  // status counts for filter labels
  const statusCounts = useMemo(() => {
    const totals = {
      ALL: invoices.length,
      DRAFT: 0,
      POSTED: 0,
      CANCELLED: 0,
    } as Record<string, number>;
    invoices.forEach(i => {
      const raw = (i.upload_status ?? i.status_id) as string | undefined;
      const key =
        raw === 'DRAFT' || raw === 'POSTED' || raw === 'CANCELLED'
          ? raw
          : 'DRAFT';
      totals[key] = (totals[key] || 0) + 1;
    });
    return totals;
  }, [invoices]);

  const filteredInvoiceOptions = useMemo(() => {
    // Do not filter out assigned invoices here — show all invoices matching
    // the selected status filter (user requested assigned invoices remain visible).
    if (invoiceStatusFilter === 'ALL') return invoiceOptions;

    return invoiceOptions.filter(opt => {
      const inv = invoices.find(i => i.id === opt.id);
      const raw = (inv?.upload_status ?? inv?.status_id) as string | undefined;
      const key =
        raw === 'DRAFT' || raw === 'POSTED' || raw === 'CANCELLED'
          ? raw
          : 'DRAFT';
      return key === invoiceStatusFilter;
    });
  }, [invoiceOptions, invoiceStatusFilter, invoices]);

  // If the currently selected invoice is no longer present in the filtered
  // options (for example after it got assigned and parent removed it),
  // automatically switch to the next available draft.
  useEffect(() => {
    if (!filteredInvoiceOptions || filteredInvoiceOptions.length === 0) return;
    const stillVisible = filteredInvoiceOptions.some(
      f => f.id === selectedInvoiceId,
    );
    if (!stillVisible) {
      // pick the first available draft and notify parent
      const next = filteredInvoiceOptions[0];
      if (next) onChangeInvoice(next.id);
    }
    // We intentionally only react to changes in the invoices list / filter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredInvoiceOptions.length, invoices]);

  return (
    <div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
      <div className='flex items-center gap-2'>
        <div className='flex flex-col'>
          <label className='text-xs text-slate-500'>Filter Status</label>
          <select
            className='form-select w-full sm:w-40'
            value={invoiceStatusFilter}
            onChange={e =>
              setInvoiceStatusFilter(e.target.value as 'ALL' | InvStatus)
            }
            aria-label='Filter invoice by status'
          >
            <option value='ALL'>ALL ({statusCounts.ALL})</option>
            <option value='DRAFT'>DRAFT ({statusCounts.DRAFT})</option>
            <option value='POSTED'>POSTED ({statusCounts.POSTED})</option>
            <option value='CANCELLED'>
              CANCELLED ({statusCounts.CANCELLED})
            </option>
          </select>
        </div>

        <div className='flex flex-col'>
          <label className='text-xs text-slate-500'>Pilih Invoice</label>
          <div className='flex items-center'>
            <select
              className='form-select w-full sm:w-[380px]'
              value={selectedInvoiceId}
              onChange={e => onChangeInvoice(e.target.value)}
              disabled={isLoading}
            >
              {filteredInvoiceOptions.map(opt => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            {/* assigned badge intentionally shown in Invoice Summary instead */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceSelector;
