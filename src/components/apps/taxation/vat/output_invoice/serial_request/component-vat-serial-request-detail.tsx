'use client';
import {
  Copy as IconCopy,
  Download as IconDownload,
  Printer as IconPrinter,
} from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import React from 'react';
import Swal from 'sweetalert2';

import CreateBreadCrumb from '@/hooks/createBreadCrumb';
import { useSerialRequestDetail } from '@/hooks/taxation/vat/output_invoice/serial_request/useSerialRequestDetail';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

import {
  buildXmlSerialRequest,
  downloadText,
  fmtNum,
  SerialRequestEntity,
  toEntity,
} from './_components';
import type { SerialRangeEntity } from './_components/serial-request-types';

// Small components for better structure and testability
// 1) StatusBadge
function StatusBadge({
  status,
  size = 'md',
}: {
  status: string;
  size?: 'sm' | 'md';
}) {
  const map: Record<string, string> = {
    DRAFT: 'bg-slate-100 text-slate-800 border border-slate-200',
    SUBMITTED: 'bg-blue-100 text-blue-800 border border-blue-200',
    APPROVED: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
    REJECTED: 'bg-rose-100 text-rose-800 border border-rose-200',
    CANCELLED: 'bg-amber-100 text-amber-800 border border-amber-200',
  };
  const classes = `${map[status] || 'bg-slate-100 text-slate-800'} ${
    size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-0.5 text-sm'
  } rounded-full inline-flex items-center`;
  return (
    <span className={classes} aria-label={`Status: ${status}`}>
      {status}
    </span>
  );
}

// 2) InfoCard
function InfoCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className='rounded-lg bg-white dark:bg-slate-800 p-4 shadow-sm border border-slate-200 dark:border-slate-700'>
      <div className='text-sm font-semibold mb-2'>{title}</div>
      <div className='text-[13px] text-slate-700 dark:text-slate-200'>
        {children}
      </div>
    </div>
  );
}

// 3) RangesTableWrapper
type TableRangeRow = SerialRangeEntity & Record<string, unknown>;
const RangesTableWrapper = ({
  rows,
  onExportCsv,
}: {
  rows: SerialRangeEntity[];
  onExportCsv: () => void;
}) => {
  return (
    <div className='rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4'>
      <RenderDataTableTaxation<TableRangeRow>
        title='Ranges'
        data={rows as TableRangeRow[]}
        columns={[
          {
            accessor: 'idx',
            title: '#',
            render: (_row: TableRangeRow, idx: number) => (
              <span>{idx + 1}</span>
            ),
          },
          {
            accessor: 'start_serial',
            title: 'Start',
            render: (row: TableRangeRow) => (
              <span className='font-mono'>{row.start_serial}</span>
            ),
          },
          {
            accessor: 'end_serial',
            title: 'End',
            render: (row: TableRangeRow) => (
              <span className='font-mono'>{row.end_serial}</span>
            ),
          },
          {
            accessor: 'count',
            title: 'Count',
            render: (row: TableRangeRow) => (
              <span className='block text-right min-w-[80px]'>
                {fmtNum(row.count || 0)}
              </span>
            ),
          },
          { accessor: 'status', title: 'Status' },
        ]}
        isLoading={false}
        exportCSV={onExportCsv}
        toolbarButtons={[
          { key: 'create', show: false },
          { key: 'bulk-insert', show: false },
          { key: 'bulk-insert-csv', show: false },
          { key: 'bulk-insert-txt', show: false },
          { key: 'export-txt', show: false },
          { key: 'export-excel', show: false },
          { key: 'print', show: false },
          { key: 'export-csv', disabled: rows.length === 0 },
        ]}
        sectionOrder={['toolbar', 'columns', 'search']}
        primaryKeyField='id'
      />
    </div>
  );
};

// 4) StatusTimeline
const StatusTimeline = ({
  items,
}: {
  items: NonNullable<SerialRequestEntity['status_history']>['data'];
}) => {
  if (!items?.length) {
    return <div className='text-sm text-slate-500'>No history.</div>;
  }
  return (
    <ol className='relative border-l border-slate-200 dark:border-slate-700 pl-4 space-y-3'>
      {items.map((h, i) => (
        <li key={i} className='ml-2'>
          <div className='flex flex-col text-[12px]'>
            <div className='flex items-center gap-2'>
              <span className='font-medium'>{h.at}</span>
              <span className='text-slate-400'>•</span>
              <span>
                <StatusBadge size='sm' status={h.from || '∅'} />
                <span className='mx-2'>→</span>
                <StatusBadge size='sm' status={h.to} />
              </span>
            </div>
            <div className='text-slate-600 dark:text-slate-300'>
              <span title={h.by || ''}>{h.by || '—'}</span>
              {h.reason && <span className='ml-2'>— {h.reason}</span>}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
};

// 5) DetailToolbar
const DetailToolbar = ({
  onExportXml,
  onCopy,
  onPrint,
}: {
  onExportXml: () => void;
  onCopy: () => Promise<void>;
  onPrint: () => void;
  disabledCsv?: boolean; // kept for future; CSV moved to table toolbar
}) => {
  return (
    <div className='flex items-center space-x-2'>
      <button
        type='button'
        onClick={onExportXml}
        className='btn btn-primary btn-sm inline-flex items-center gap-2'
        aria-label='Export XML'
      >
        <IconDownload className='h-4 w-4' />
        <span>Export XML</span>
      </button>
      <button
        type='button'
        onClick={onCopy}
        className='btn btn-outline-secondary btn-sm inline-flex items-center gap-2'
        aria-label='Copy request code'
      >
        <IconCopy className='h-4 w-4' />
        <span>Copy Code</span>
      </button>
      <button
        type='button'
        onClick={onPrint}
        className='btn btn-outline-secondary btn-sm inline-flex items-center gap-2'
        aria-label='Print'
      >
        <IconPrinter className='h-4 w-4' />
        <span>Print</span>
      </button>
    </div>
  );
};

/*
  Detail page for a Serial Request.
  Reuses structure of PreviewModal but rendered as full page.
*/
const ComponentVatSerialRequestDetail = () => {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string | undefined;

  const { data, isLoading, isError } = useSerialRequestDetail(id, {
    includeRelation: 'ranges,status_history',
    includeDeleted: true,
  });
  const request: SerialRequestEntity | undefined = data
    ? toEntity(data)
    : undefined;
  // After loading/error guards, request is defined
  const r = request as SerialRequestEntity;
  // Ranges rows for the detail table
  const rangeRows = React.useMemo<SerialRangeEntity[]>(
    () => r?.ranges?.data || [],
    [r?.ranges],
  );
  // live region message for a11y feedback
  const [liveMsg, setLiveMsg] = React.useState<string>('');
  // Print handler: open new tab with printable HTML matching list print UX
  const escapeHtml = (unsafe: unknown) => {
    if (unsafe === null || unsafe === undefined) return '';
    return String(unsafe)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  const handlePrint = () => {
    const now = new Date().toLocaleString('id-ID');
    const thead = `<thead><tr>
      <th style="width:220px">Start</th>
      <th style="width:220px">End</th>
      <th style="width:90px" class="num">Count</th>
      <th style="width:140px">Status</th>
    </tr></thead>`;

    const ranges = (r.ranges?.data || []) as unknown[];
    const tbody = `<tbody>${ranges
      .map(g => {
        const gg = g as Record<string, unknown>;
        return `<tr>
          <td class="mono">${escapeHtml(gg['start_serial'])}</td>
          <td class="mono">${escapeHtml(gg['end_serial'])}</td>
          <td class="num">${fmtNum((gg['count'] as number) || 0)}</td>
          <td>${escapeHtml(gg['status'] || '—')}</td>
        </tr>`;
      })
      .join('')}${
      ranges.length === 0
        ? `<tr><td colspan="4" style="text-align:center;padding:24px;color:#64748b;font-style:italic">No ranges</td></tr>`
        : ''
    }</tbody>`;

    const timelineItems = (r.status_history?.data || []) as unknown[];
    const timelineHtml = timelineItems.length
      ? `<ol>${timelineItems
          .map(h => {
            const hh = h as Record<string, unknown>;
            return `<li style="margin-bottom:8px"><strong>${escapeHtml(
              hh['at'],
            )}</strong> — ${escapeHtml(hh['by'] || '—')} — ${escapeHtml(
              hh['from'] || '∅',
            )} → ${escapeHtml(hh['to'])}${
              hh['reason'] ? ` — ${escapeHtml(hh['reason'])}` : ''
            }</li>`;
          })
          .join('')}</ol>`
      : '<div style="color:#64748b;font-style:italic">No history.</div>';

    const html = `<!DOCTYPE html><html><head><title>Serial Request ${escapeHtml(
      r.request_code,
    )}</title>
      <meta charset="utf-8" />
      <style>
        @page { size: A4 landscape; margin: 14mm; }
        html,body { font-family: system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Noto Sans",sans-serif; font-size:13px; color:#0f172a; }
        h1 { font-size:18px; margin:0 0 4px; font-weight:600; }
        .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, "Roboto Mono", "Courier New", monospace; }
        .meta { font-size:12px; color:#475569; margin-bottom:12px; display:flex; flex-wrap:wrap; gap:12px; }
        .summary { background:#f1f5f9; border:1px solid #e2e8f0; padding:8px 10px; border-radius:6px; margin:0 0 14px; }
        table { width:100%; border-collapse:separate; border-spacing:0; box-shadow:0 0 0 1px #e2e8f0; border-radius:8px; overflow:hidden; margin-top:8px }
        thead th { background:#f8fafc; color:#0f172a; font-weight:600; text-align:left; padding:8px 10px; font-size:12px; border-bottom:1px solid #e2e8f0; }
        tbody td { padding:6px 10px; border-bottom:1px solid #f1f5f9; vertical-align:top; }
        .num { text-align:right; white-space:nowrap; }
        footer { margin-top:14px; font-size:10px; color:#64748b; text-align:right; }
        .watermark { position:fixed; inset:0; display:flex; align-items:center; justify-content:center; font-size:56px; font-weight:700; color:#0f172a0d; pointer-events:none; user-select:none; }
      </style>
    </head><body>
      <div class="watermark">CONFIDENTIAL</div>
      <header>
        <h1>Serial Request — ${escapeHtml(r.request_code)}</h1>
        <div class="meta">
          <span>Generated: ${now}</span>
          <span>Request Date: ${escapeHtml(r.request_date)}</span>
          <span>Year: ${escapeHtml(String(r.year))}</span>
          <span>Strategy: ${escapeHtml(r.strategy)}</span>
          <span>Status: ${escapeHtml(r.status)}</span>
          <span>Requested: ${fmtNum(r.quantity_requested)}</span>
          <span>Approved: ${fmtNum(r.quantity_approved || 0)}</span>
        </div>
        ${
          r.notes
            ? `<div class="summary">Notes: ${escapeHtml(r.notes)}</div>`
            : ''
        }
      </header>
      <main>
        <section>
          <h2 style="font-size:14px;margin:10px 0">Ranges</h2>
          <table>${thead}${tbody}</table>
        </section>
        <section style="margin-top:18px">
          <h2 style="font-size:14px;margin:10px 0">Status Timeline</h2>
          ${timelineHtml}
        </section>
      </main>
      <footer>Generated by ERP Taxation Module • ${now}</footer>
      <script>window.addEventListener('load',()=>{setTimeout(()=>{window.print();},40);});</script>
    </body></html>`;

    const win = window.open('', '_blank');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
    }
  };
  // (Optional) summary can be re-added if needed; using table's own search instead

  if (isLoading) {
    return (
      <main className='max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8'>
        <div className='flex items-start justify-between mb-6'>
          <div className='space-y-2'>
            <div className='h-6 w-64 rounded bg-slate-200 dark:bg-slate-700 animate-pulse' />
            <div className='h-4 w-96 rounded bg-slate-200 dark:bg-slate-700 animate-pulse' />
          </div>
          <div className='flex items-center space-x-2'>
            <div className='h-8 w-28 rounded bg-slate-200 dark:bg-slate-700 animate-pulse' />
            <div className='h-8 w-36 rounded bg-slate-200 dark:bg-slate-700 animate-pulse' />
          </div>
        </div>
        <section className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-6'>
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className='rounded-lg bg-white dark:bg-slate-800 p-4 shadow-sm border border-slate-200 dark:border-slate-700'
            >
              <div className='h-4 w-24 rounded bg-slate-200 dark:bg-slate-700 mb-2 animate-pulse' />
              <div className='space-y-2'>
                <div className='h-3 w-40 rounded bg-slate-200 dark:bg-slate-700 animate-pulse' />
                <div className='h-3 w-48 rounded bg-slate-200 dark:bg-slate-700 animate-pulse' />
                <div className='h-3 w-56 rounded bg-slate-200 dark:bg-slate-700 animate-pulse' />
              </div>
            </div>
          ))}
        </section>
        <section className='mb-6'>
          <div className='h-8 w-32 rounded bg-slate-200 dark:bg-slate-700 mb-3 animate-pulse' />
          <div className='h-64 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 animate-pulse' />
        </section>
      </main>
    );
  }

  if (!request || isError) {
    return (
      <div className='p-6 space-y-4'>
        <div className='flex items-center justify-between'>
          <h1 className='text-xl font-semibold'>Serial Request Detail</h1>
          <button
            className='btn btn-outline-secondary btn-sm'
            onClick={() => router.back()}
          >
            Back
          </button>
        </div>
        <div className='rounded border border-slate-200 p-6 bg-white dark:bg-slate-800 text-sm'>
          Data tidak ditemukan.
        </div>
      </div>
    );
  }

  const statusBadge = (st: string) => <StatusBadge size='sm' status={st} />;

  return (
    <main className='max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8'>
      <CreateBreadCrumb
        pathname={`/taxation/vat/output_invoice/serial_request/${r.id}`}
      />

      {/* Header + Toolbar */}
      <div className='mb-6 mt-3 ml-2'>
        <header className='flex items-start justify-between'>
          <div>
            <h1 className='text-2xl font-semibold leading-7 text-slate-900 dark:text-slate-100'>
              Serial Request — Detail
            </h1>
            <p className='text-sm text-slate-500'>
              Informasi lengkap nomor seri yang diajukan.
            </p>
            <div className='mt-2 text-[12px] flex flex-wrap items-center gap-2'>
              <span className='text-slate-500'>Request Code:</span>
              <span className='font-mono text-slate-800 dark:text-slate-100'>
                {r.request_code}
              </span>
              <span className='text-slate-400'>•</span>
              <span className='text-slate-500'>Status:</span>
              {statusBadge(r.status)}
              <span className='text-slate-400'>•</span>
              <span className='text-slate-500'>Year:</span>
              <span>{r.year}</span>
            </div>
          </div>
          <DetailToolbar
            onExportXml={() => {
              const xml = buildXmlSerialRequest(r);
              downloadText(
                `serial_request_${r.request_code}.xml`,
                xml,
                'application/xml;charset=utf-8;',
              );
            }}
            onCopy={async () => {
              try {
                await navigator.clipboard.writeText(r.request_code);
                setLiveMsg('Request code copied to clipboard.');
                Swal.fire(
                  'Copied',
                  'Request code copied to clipboard.',
                  'success',
                );
              } catch {
                setLiveMsg('Failed to copy request code.');
                Swal.fire('Error', 'Failed to copy to clipboard.', 'error');
              }
            }}
            onPrint={handlePrint}
          />
        </header>
      </div>
      {/* aria-live region for copy feedback */}
      <div className='sr-only' aria-live='polite'>
        {liveMsg}
      </div>

      {/* Info Cards */}
      <section className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-6'>
        <InfoCard title='General'>
          <div className='space-y-0.5 text-[12px]'>
            <div>Code: {r.request_code}</div>
            <div>Date: {r.request_date}</div>
            <div>Year: {r.year}</div>
            <div>Strategy: {r.strategy}</div>
          </div>
        </InfoCard>
        <InfoCard title='Quantity'>
          <div className='space-y-0.5 text-[12px]'>
            <div>Requested: {fmtNum(r.quantity_requested)}</div>
            <div>Approved: {fmtNum(r.quantity_approved || 0)}</div>
            <div>Status: {r.status}</div>
          </div>
        </InfoCard>
        <InfoCard title='Meta'>
          <div className='space-y-0.5 text-[12px]'>
            <div>Created: {r.created_date}</div>
            <div>Updated: {r.updated_date || '—'}</div>
            <div>Deleted: {r.is_deleted ? 'Yes' : 'No'}</div>
            {r.deleted_date && <div>Deleted At: {r.deleted_date}</div>}
          </div>
        </InfoCard>
      </section>

      {!!r.notes && (
        <section className='rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 text-sm mb-6'>
          <div className='font-semibold mb-1'>Notes</div>
          <div className='text-[12px] whitespace-pre-wrap'>{r.notes}</div>
        </section>
      )}

      {!!r.ranges?.data?.length && (
        <section className='mb-6'>
          <div className='font-semibold mb-2'>Ranges</div>
          <RangesTableWrapper
            rows={rangeRows}
            onExportCsv={() => {
              const rows = r.ranges?.data || [];
              if (!rows.length) return;
              const header = [
                'id',
                'start_serial',
                'end_serial',
                'count',
                'status',
              ];
              const csvRows = rows.map(g => [
                g.id,
                g.start_serial,
                g.end_serial,
                String(g.count || 0),
                g.status,
              ]);
              const csv = [
                header.join(','),
                ...csvRows.map(cols =>
                  cols.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','),
                ),
              ].join('\n');
              downloadText(
                `serial_request_${r.request_code}_ranges.csv`,
                csv,
                'text/csv;charset=utf-8;',
              );
            }}
          />
        </section>
      )}

      <section className='mb-6'>
        <div className='font-semibold mb-2'>Status Timeline</div>
        <StatusTimeline items={r.status_history?.data || []} />
      </section>
    </main>
  );
};

export default ComponentVatSerialRequestDetail;
