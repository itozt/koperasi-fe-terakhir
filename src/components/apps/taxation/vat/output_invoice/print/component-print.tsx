'use client';

import { Dialog, Transition } from '@headlessui/react';
/**
 * Print UI for e-Faktur Output
 *
 * Single-file component that renders a print preview and a printable
 * snapshot (opened in a new tab). The file intentionally groups small
 * helpers and inner components nearby for discoverability. Keep changes
 * minimal and document public helpers with JSDoc to meet professional
 * standards.
 */
import {
  Download as IconDownload,
  Eye as IconEye,
  Printer as IconPrinter,
  X as IconX,
} from 'lucide-react';
import React, { Fragment, useMemo, useState } from 'react';
import Swal from 'sweetalert2';

import useGetStoredPreviewOutputInvoice from '@/hooks/taxation/vat/output_invoice/draft/useGetStoredPreviewOutputInvoice';
import type {
  InvoiceStatus as InvoiceStatusType,
  OutputInvoice as OutputInvoiceType,
  XmlStatus as XmlStatusType,
} from '@/hooks/taxation/vat/output_invoice/print/types';
import useExportOutputInvoicesCsv from '@/hooks/taxation/vat/output_invoice/print/useExportOutputInvoicesCsv';
import useListOutputInvoices from '@/hooks/taxation/vat/output_invoice/print/useListOutputInvoices';

/* =========================================================================================
  Types (shared with API hooks)
  Use the canonical types from the hooks to ensure compatibility.
========================================================================================= */

type InvoiceStatus = InvoiceStatusType;
type XmlStatus = XmlStatusType;
type OutputInvoice = OutputInvoiceType;

type LineItemLocal = {
  description: string;
  qty: number;
  unit_price: number;
  dpp: number;
  vat: number;
};

// Data comes from API hooks (see useListOutputInvoices).

// No in-file master data required for this component.

/* =========================================================================================
   Utils
========================================================================================= */
const fmt = (n: number) => new Intl.NumberFormat('id-ID').format(n);
const today = () => new Date().toISOString().slice(0, 10);
function chunkArray<T>(arr: T[], size: number): T[][] {
  if (size <= 0) return [arr];
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}
const badgeForStatus = (s: InvoiceStatus) =>
  ({
    DRAFT: 'bg-amber-100 text-amber-800',
    APPROVED: 'bg-blue-100 text-blue-800',
    POSTED: 'bg-emerald-100 text-emerald-800',
    CANCELLED: 'bg-rose-100 text-rose-800',
  })[s];

const badgeForXml = (s: XmlStatus) =>
  ({
    NOT_GENERATED: 'bg-slate-100 text-slate-700',
    VALID: 'bg-emerald-100 text-emerald-800',
    ERROR: 'bg-rose-100 text-rose-800',
    GENERATED: 'bg-indigo-100 text-indigo-800',
  })[s];

/**
 * Format XML for display in the UI.
 *
 * This attempts to pretty-print a small XML snippet so it is readable
 * inside a <pre> block. It is intentionally conservative and falls back
 * to the original string if parsing/formatting fails.
 *
 * @param xml - raw XML string
 * @returns pretty-printed XML (or original input on failure)
 */
function formatXmlPreview(xml: unknown): string {
  if (!xml || typeof xml !== 'string') return '';
  try {
    // Minimal pretty-print: insert line breaks between tags then indent
    const compact = xml.replace(/>\s+</g, '><').trim();
    const withBreaks = compact.replace(/>(?=<)/g, '>\n');
    const lines = withBreaks.split(/\r?\n/);
    const out: string[] = [];
    let indent = 0;
    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed) return;

      if (/^<\//.test(trimmed)) {
        // closing tag
        indent = Math.max(indent - 1, 0);
      }

      const pad = '  '.repeat(indent);
      out.push(pad + trimmed);

      // Increase indent for simple opening tags that are not self-closing.
      if (/^<[^!/?][^>]*[^/]?>$/.test(trimmed) && !/^<.*>.*<\//.test(trimmed)) {
        indent += 1;
      }
    });
    return out.join('\n');
  } catch {
    return String(xml);
  }
}

/* =========================================================================================
   UI Helpers
========================================================================================= */
// (IconBtn removed) toolbar uses native buttons for clearer semantics and styles

type PrintMode = 'SUMMARY' | 'DETAIL' | 'COVER_SUMMARY';
type Density = 'COMFORTABLE' | 'COMPACT';

/* =========================================================================================
   Component
========================================================================================= */
/**
 * ComponentPrint
 * Renders the print preview UI and opens a printable snapshot in a new tab.
 * The implementation keeps small helper functions and inner components
 * together in this file for readability and to avoid scattering concerns.
 */
const ComponentPrint: React.FC = () => {
  /* ========= Filters ========= */
  // Show DRAFT invoices by default in the preview so fetched items are visible
  const [includeDraft, setIncludeDraft] = useState<boolean>(true);
  const [onlyGenerated, setOnlyGenerated] = useState<boolean>(false);

  /* ========= Print Options ========= */
  const [mode, setMode] = useState<PrintMode>('SUMMARY');
  // Grouping removed for print UI; single-group behaviour used instead
  const [rowsPerPage, setRowsPerPage] = useState<number>(20);
  const [density, setDensity] = useState<Density>('COMFORTABLE');
  const [showSerial, setShowSerial] = useState<boolean>(true);
  const [showXmlStatus, setShowXmlStatus] = useState<boolean>(true);
  const [showSignBlock, setShowSignBlock] = useState<boolean>(true);
  const [watermarkDraft, setWatermarkDraft] = useState<boolean>(true);

  /* ========= Signatory ========= */
  const [preparedBy, setPreparedBy] = useState<string>('Vera S.');
  const [approvedBy, setApprovedBy] = useState<string>('Rendy P.');
  const [location, setLocation] = useState<string>('Jakarta');
  const [printDate, setPrintDate] = useState<string>(today());

  /* ========= Data (sorted + filtered) ========= */
  // Fetch list from API (no server-side pagination here by default)
  const listQ = useListOutputInvoices();
  // (DebugPanel removed) UI now hides runtime diagnostics to keep header clean
  const sorted = useMemo(() => {
    const itemsLocal = listQ.data?.items ?? [];
    return [...itemsLocal].sort((a, b) => {
      if (a.invoice_date !== b.invoice_date)
        return a.invoice_date.localeCompare(b.invoice_date);
      return a.invoice_number.localeCompare(b.invoice_number);
    });
  }, [listQ.data]);

  const filtered = useMemo(() => {
    return sorted.filter(r => {
      if (!includeDraft && r.status_id === 'DRAFT') return false;
      if (onlyGenerated && r.xml_status !== 'GENERATED') return false;
      return true;
    });
  }, [sorted, includeDraft, onlyGenerated]);

  const totals = useMemo(() => {
    const dpp = filtered.reduce((a, b) => a + (b.dpp_total ?? 0), 0);
    const vat = filtered.reduce((a, b) => a + (b.vat_total ?? 0), 0);
    const grand = filtered.reduce((a, b) => a + (b.grand_total ?? 0), 0);
    return { dpp, vat, grand, count: filtered.length };
  }, [filtered]);

  const grouped = useMemo(() => {
    // Branch grouping removed (branch data not present in print model).
    // Keep grouping behaviour simple: return single group containing all rows.
    return { '': filtered };
  }, [filtered]);

  /* ========= Build pages ========= */
  type Page = { title: string; rows: OutputInvoice[] };
  const pages = useMemo(() => {
    const out: Page[] = [];
    if (mode === 'DETAIL') {
      Object.entries(grouped).forEach(([_key, rows]) => {
        rows.forEach(r => out.push({ title: 'Detail', rows: [r] }));
      });
      return out;
    }
    Object.entries(grouped).forEach(([_key, rows]) => {
      const chunks = chunkArray(rows, rowsPerPage);
      chunks.forEach((ch, idx) =>
        out.push({
          title: `Summary${
            chunks.length > 1 ? ` (Page ${idx + 1}/${chunks.length})` : ''
          }`,
          rows: ch,
        }),
      );
    });
    return out;
  }, [grouped, mode, rowsPerPage]);

  // Density-dependent classes
  const tableTextClass = density === 'COMPACT' ? 'text-[10px]' : 'text-[11px]';
  const denseRowClass = density === 'COMPACT' ? 'py-1' : 'py-2';

  /* ========= Actions ========= */
  const doPrint = () => window.print();

  // hook to fetch single previews (for prefetching). We will call mutation manually.
  const previewStoredQ = useGetStoredPreviewOutputInvoice();
  const exportCsvQ = useExportOutputInvoicesCsv();

  const downloadCSV = () => {
    if (!filtered.length)
      return Swal.fire('Info', 'Tidak ada data pada filter saat ini.', 'info');

    // For large sets, delegate to server CSV export to avoid OOM in client
    if (filtered.length > 500) {
      exportCsvQ.mutate(
        {
          filter: {
            /* reuse current UI filters if needed */
          },
        },
        {
          onSuccess: resp => {
            const blob = resp.data as Blob;
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.setAttribute(
              'download',
              `efaktur_print_${printDate.replace(/-/g, '')}.csv`,
            );
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 300);
          },
          onError: () =>
            Swal.fire('Error', 'Gagal men-download CSV dari server', 'error'),
        },
      );
      return;
    }
    const header = [
      'invoice_id',
      'invoice_number',
      'invoice_date',
      'customer',
      'serial',
      'status',
      'xml_status',
      'dpp',
      'vat',
      'grand_total',
    ];
    const rows = filtered.map(r => [
      r.id,
      r.invoice_number,
      r.invoice_date,
      r.customer_name,
      r.serial_number || '',
      r.status_id,
      r.xml_status,
      String(r.dpp_total),
      String(r.vat_total),
      String(r.grand_total),
    ]);
    const csv = [
      header.join(','),
      ...rows.map(row =>
        row.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','),
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute(
      'download',
      `efaktur_print_${printDate.replace(/-/g, '')}.csv`,
    );
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 300);
  };

  // Printing state to disable button while generating
  const [isPrinting, setIsPrinting] = useState(false);

  // (removed) parseItemsFromXml helper: printing now snapshots the rendered DOM

  // Print handler: snapshot rendered preview (#print-root) and open in new tab for accurate print
  const handlePrint = async () => {
    if (!filtered.length) {
      return Swal.fire('Info', 'Tidak ada data pada filter saat ini.', 'info');
    }
    setIsPrinting(true);

    // Ensure previews exist for DETAIL mode
    if (mode === 'DETAIL') {
      for (const inv of filtered) {
        try {
          await previewStoredQ.mutateAsync(inv.id);
        } catch {
          // preview failed for this invoice id; continue silently
        }
      }
    }

    try {
      const root = document.getElementById('print-root');
      if (!root) {
        // fallback to native print if preview not available
        doPrint();
        return;
      }

      const headHtml = document.head ? document.head.innerHTML : '';
      // Clone the print root so we can modify the snapshot without
      // affecting the live DOM. Expand any <details> nodes so the
      // "View XML" sections are visible in the generated print tab.
      const clone = root.cloneNode(true) as HTMLElement;
      try {
        const details = Array.from(
          clone.querySelectorAll('details'),
        ) as HTMLDetailsElement[];
        details.forEach(d => {
          try {
            d.open = true;
          } catch {
            /* ignore */
          }
        });
      } catch {
        /* ignore clone traversal errors */
      }
      const contentHtml = clone.outerHTML;

      // Extra print styles to make page-breaks more robust and avoid content being
      // cut off when elements overflow. We inject these styles into the snapshot
      // head in addition to the existing document head so that printing behaves
      // more predictably across browsers.
      const extraPrintStyles = `
        <style>
          /* Set page size and default page margin */
          @page { size: A4; margin: 14mm; }

          /* Ensure .page containers break as pages and avoid breaking inside */
          .page {
            break-after: page;
            page-break-after: always;
            break-inside: avoid;
            -webkit-column-break-inside: avoid;
            page-break-inside: avoid;
            /* allow overflow to be visible when printing to avoid clipping */
            overflow: visible !important;
          }

          /* Tables and rows should avoid being split across pages */
          table, thead, tbody, tr, td, th {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }

          /* Prevent long table rows from being clipped; allow them to flow to next page */
          .break-inside-avoid, .avoid-page-break {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }

       /* For elements with shrink/overflow, let content expand on next page */
       .page * { overflow: visible !important; }

       /* Neutralize utility max-height/overflow classes (Tailwind) that were
         applied in the preview container so content isn't clipped in print. */
       body, body * { max-height: none !important; height: auto !important; overflow: visible !important; }

          /* Hide interactive screen-only elements if any slipped into snapshot */
          .no-print, .print-hide { display: none !important; }

          /* Small safety: ensure images don't overflow the page width */
          img { max-width: 100% !important; height: auto !important; }

          /* Force consistent box-sizing */
          html, body { box-sizing: border-box; }
        </style>
      `;

      const docHtml = `<!doctype html><html><head>${headHtml}${extraPrintStyles}</head><body>${contentHtml}<script>window.addEventListener('load',()=>{setTimeout(()=>{window.print();},80);});</script></body></html>`;

      const win = window.open('', '_blank');
      if (win) {
        win.document.open();
        win.document.write(docHtml);
        win.document.close();
        win.focus();
      } else {
        // Unable to open new window for print (likely blocked) — fallback to native print
        doPrint();
      }
    } finally {
      setIsPrinting(false);
    }
  };

  /* ========= Toolbar (screen only) ========= */
  const Toolbar = (
    <div className='w-full min-w-0 p-4 bg-white rounded border shadow-sm'>
      <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
        {/* Left: quick toggles */}
        <div className='flex items-center gap-3 flex-wrap'>
          <label className='inline-flex items-center gap-2'>
            <input
              type='checkbox'
              className='form-checkbox'
              checked={includeDraft}
              onChange={e => setIncludeDraft(e.target.checked)}
            />
            <span className='text-sm text-slate-700'>Include DRAFT</span>
          </label>
          <label className='inline-flex items-center gap-2'>
            <input
              type='checkbox'
              className='form-checkbox'
              checked={onlyGenerated}
              onChange={e => setOnlyGenerated(e.target.checked)}
            />
            <span className='text-sm text-slate-700'>Only GENERATED</span>
          </label>
        </div>

        {/* Center: control grid */}
        <div className='flex-1 flex justify-center'>
          <div className='grid grid-cols-2 md:grid-cols-4 gap-3 w-full max-w-3xl'>
            <div>
              <label className='text-xs text-slate-500 block mb-1'>Mode</label>
              <select
                className='form-select w-full h-[38px]'
                value={mode}
                onChange={e => setMode(e.target.value as PrintMode)}
              >
                <option value='SUMMARY'>Summary</option>
                <option value='DETAIL'>Detail</option>
                <option value='COVER_SUMMARY'>Cover + Summary</option>
              </select>
            </div>

            {/* Group selector removed for print UI */}

            <div>
              <label className='text-xs text-slate-500 block mb-1'>Rows</label>
              <select
                className='form-select w-full h-[38px]'
                value={rowsPerPage}
                onChange={e => setRowsPerPage(parseInt(e.target.value, 10))}
                disabled={mode === 'DETAIL'}
              >
                {[15, 20, 25, 30, 40, 50].map(n => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className='text-xs text-slate-500 block mb-1'>
                Density
              </label>
              <select
                className='form-select w-full h-[38px]'
                value={density}
                onChange={e => setDensity(e.target.value as Density)}
              >
                <option value='COMFORTABLE'>Comfortable</option>
                <option value='COMPACT'>Compact</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right: actions */}
        <div className='flex items-center gap-2 justify-end'>
          <button
            type='button'
            onClick={() => setShowCoverPreview(true)}
            disabled={isPrinting}
            className={`inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm text-slate-700 hover:bg-slate-50 ${
              isPrinting ? 'opacity-60 cursor-not-allowed' : ''
            }`}
            aria-label='Preview Cover'
          >
            <IconEye className='h-4 w-4' />
            <span className='hidden md:inline'>Preview</span>
          </button>

          <button
            type='button'
            onClick={downloadCSV}
            disabled={isPrinting}
            className={`inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm border text-slate-700 hover:bg-slate-50 ${
              isPrinting ? 'opacity-60 cursor-not-allowed' : ''
            }`}
            aria-label='Download CSV'
          >
            <IconDownload className='h-4 w-4 text-rose-600' />
            <span className='hidden md:inline'>Download</span>
          </button>

          <button
            type='button'
            onClick={handlePrint}
            disabled={isPrinting}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm bg-indigo-600 text-white hover:bg-indigo-700 ${
              isPrinting ? 'opacity-60 cursor-not-allowed' : ''
            }`}
            aria-label='Print'
          >
            <IconPrinter className='h-4 w-4' />
            <span>{isPrinting ? 'Preparing…' : 'Print'}</span>
          </button>
        </div>
      </div>

      <div className='border-t mt-4 pt-3'>
        <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-3'>
          <div className='flex items-center gap-3 flex-wrap'>
            <label className='inline-flex items-center gap-2 text-sm'>
              <input
                id='show_serial'
                type='checkbox'
                className='form-checkbox'
                checked={showSerial}
                onChange={e => setShowSerial(e.target.checked)}
              />
              <span className='text-sm text-slate-700'>Show Serial</span>
            </label>
            <label className='inline-flex items-center gap-2 text-sm'>
              <input
                id='show_xml'
                type='checkbox'
                className='form-checkbox'
                checked={showXmlStatus}
                onChange={e => setShowXmlStatus(e.target.checked)}
              />
              <span className='text-sm text-slate-700'>Show XML</span>
            </label>
            <label className='inline-flex items-center gap-2 text-sm'>
              <input
                id='show_sign'
                type='checkbox'
                className='form-checkbox'
                checked={showSignBlock}
                onChange={e => setShowSignBlock(e.target.checked)}
              />
              <span className='text-sm text-slate-700'>Signature Block</span>
            </label>
            <label className='inline-flex items-center gap-2 text-sm'>
              <input
                id='wm_draft'
                type='checkbox'
                className='form-checkbox'
                checked={watermarkDraft}
                onChange={e => setWatermarkDraft(e.target.checked)}
              />
              <span className='text-sm text-slate-700'>Watermark DRAFT</span>
            </label>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-4 gap-3 w-full md:w-auto'>
            <div className='md:col-span-1'>
              <label className='text-xs text-slate-500 block mb-1'>
                Prepared
              </label>
              <input
                className='form-input w-full'
                value={preparedBy}
                onChange={e => setPreparedBy(e.target.value)}
              />
            </div>
            <div className='md:col-span-1'>
              <label className='text-xs text-slate-500 block mb-1'>
                Approved
              </label>
              <input
                className='form-input w-full'
                value={approvedBy}
                onChange={e => setApprovedBy(e.target.value)}
              />
            </div>
            <div>
              <label className='text-xs text-slate-500 block mb-1'>
                Location
              </label>
              <input
                className='form-input w-full'
                value={location}
                onChange={e => setLocation(e.target.value)}
              />
            </div>
            <div>
              <label className='text-xs text-slate-500 block mb-1'>
                Print Date
              </label>
              <input
                className='form-input w-full'
                type='date'
                value={printDate}
                onChange={e => setPrintDate(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className='mt-3 text-xs text-slate-600 flex flex-wrap gap-4'>
        <div>
          <span className='font-semibold'>Total Invoices:</span> {totals.count}
        </div>
        <div>
          <span className='font-semibold'>DPP:</span> Rp {fmt(totals.dpp)}
        </div>
        <div>
          <span className='font-semibold'>VAT:</span> Rp {fmt(totals.vat)}
        </div>
        <div>
          <span className='font-semibold'>Grand Total:</span> Rp{' '}
          {fmt(totals.grand)}
        </div>
      </div>
    </div>
  );

  // Insert debug panel above main UI for troubleshooting
  const ScreenHeader = <div className='mb-2'>{Toolbar}</div>;

  // Debug logging removed: keep the dependency list reactive behavior intact
  // If future runtime diagnostics are needed, re-enable targeted logs here.

  /* ========= Print parts ========= */
  const PageHeader: React.FC<{ title: string }> = ({ title }) => {
    return (
      <div className='flex flex-col gap-1'>
        <div className='text-base font-bold'>e-Faktur Output — {title}</div>
        <div className='text-xs text-slate-600'>
          <span className='mr-2'>
            Printed: {location}, {printDate}
          </span>
        </div>
      </div>
    );
  };

  const SummaryTable: React.FC<{ rows: OutputInvoice[] }> = ({ rows }) => {
    const pageTotals = rows.reduce(
      (acc, r) => {
        acc.dpp += r.dpp_total;
        acc.vat += r.vat_total;
        acc.grand += r.grand_total;
        return acc;
      },
      { dpp: 0, vat: 0, grand: 0 },
    );

    return (
      <div className='overflow-x-auto'>
        <table className={`w-full ${tableTextClass} border-collapse`}>
          <thead>
            <tr className='bg-slate-100 text-slate-700'>
              <th className='border px-2 py-1 text-left'>No</th>
              <th className='border px-2 py-1 text-left'>Invoice</th>
              <th className='border px-2 py-1 text-left'>Date</th>
              <th className='border px-2 py-1 text-left'>Customer</th>
              {showSerial && (
                <th className='border px-2 py-1 text-left'>Serial</th>
              )}
              <th className='border px-2 py-1 text-right'>DPP</th>
              <th className='border px-2 py-1 text-right'>VAT</th>
              <th className='border px-2 py-1 text-right'>Grand</th>
              <th className='border px-2 py-1 text-left'>Status</th>
              {showXmlStatus && (
                <th className='border px-2 py-1 text-left'>XML</th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={r.id} className='break-inside-avoid'>
                <td className={`border px-2 ${denseRowClass}`}>{idx + 1}</td>
                <td className={`border px-2 ${denseRowClass}`}>
                  {r.invoice_number}
                </td>
                <td className={`border px-2 ${denseRowClass}`}>
                  {r.invoice_date}
                </td>
                <td className={`border px-2 ${denseRowClass}`}>
                  {r.customer_name}
                </td>
                {showSerial && (
                  <td className={`border px-2 ${denseRowClass}`}>
                    {r.serial_number || (
                      <span className='text-slate-400'>—</span>
                    )}
                  </td>
                )}
                <td className={`border px-2 ${denseRowClass} text-right`}>
                  Rp {fmt(r.dpp_total)}
                </td>
                <td className={`border px-2 ${denseRowClass} text-right`}>
                  Rp {fmt(r.vat_total)}
                </td>
                <td
                  className={`border px-2 ${denseRowClass} text-right font-medium`}
                >
                  Rp {fmt(r.grand_total)}
                </td>
                <td className={`border px-2 ${denseRowClass}`}>
                  <span
                    className={`inline-block rounded px-2 py-0.5 ${
                      density === 'COMPACT' ? 'text-[9px]' : 'text-[10px]'
                    } font-semibold ${badgeForStatus(r.status_id)}`}
                  >
                    {r.status_id}
                  </span>
                </td>
                {showXmlStatus && (
                  <td className={`border px-2 ${denseRowClass}`}>
                    <div
                      className={`${
                        density === 'COMPACT' ? 'text-[9px]' : 'text-[10px]'
                      } mb-1`}
                    >
                      {/* If preview_payload is missing and xml_status is not GENERATED,
                          surface NOT_GENERATED so users see it's not prepared */}
                      {(() => {
                        const displayXmlStatus =
                          r.preview_payload == null &&
                          r.xml_status !== 'GENERATED'
                            ? ('NOT_GENERATED' as XmlStatus)
                            : (r.xml_status as XmlStatus);
                        return (
                          <span
                            className={`inline-block rounded px-2 py-0.5 font-semibold ${badgeForXml(
                              displayXmlStatus,
                            )}`}
                          >
                            {displayXmlStatus}
                          </span>
                        );
                      })()}
                    </div>
                    {/* Render preview_payload (fallback to response/request payloads)
                        Only show "View XML" when a non-empty payload exists and
                        when the computed display status is not NOT_GENERATED. */}
                    {(() => {
                      const xmlPayload =
                        r.preview_payload ??
                        r.response_payload ??
                        r.request_payload;
                      const hasPayload =
                        typeof xmlPayload === 'string' &&
                        String(xmlPayload).trim().length > 0;
                      const displayXmlStatus =
                        r.preview_payload == null &&
                        r.xml_status !== 'GENERATED'
                          ? ('NOT_GENERATED' as XmlStatus)
                          : (r.xml_status as XmlStatus);
                      if (!hasPayload || displayXmlStatus === 'NOT_GENERATED')
                        return null;
                      return (
                        <details className='text-xs'>
                          <summary className='cursor-pointer text-slate-600'>
                            View XML
                          </summary>
                          <pre
                            className={`whitespace-pre-wrap max-h-40 overflow-auto mt-2 p-2 bg-slate-50 ${tableTextClass} font-mono rounded`}
                          >
                            {formatXmlPreview(xmlPayload)}
                          </pre>
                        </details>
                      );
                    })()}
                  </td>
                )}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td
                  className='border px-2 py-4 text-center text-slate-500'
                  colSpan={
                    showSerial && showXmlStatus
                      ? 10
                      : showSerial || showXmlStatus
                        ? 9
                        : 8
                  }
                >
                  No data
                </td>
              </tr>
            )}
          </tbody>
          {rows.length > 0 && (
            <tfoot>
              <tr className='bg-slate-50'>
                <td
                  className='border px-2 py-1 text-right'
                  colSpan={showSerial ? 5 : 4}
                >
                  <span className='font-medium'>Page Total</span>
                </td>
                <td className='border px-2 py-1 text-right font-medium'>
                  Rp {fmt(pageTotals.dpp)}
                </td>
                <td className='border px-2 py-1 text-right font-medium'>
                  Rp {fmt(pageTotals.vat)}
                </td>
                <td className='border px-2 py-1 text-right font-semibold'>
                  Rp {fmt(pageTotals.grand)}
                </td>
                <td
                  className='border px-2 py-1'
                  colSpan={showXmlStatus ? 2 : 1}
                ></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    );
  };

  const DetailInvoice: React.FC<{ inv: OutputInvoice }> = ({ inv }) => {
    // use shared density classes
    // if lines are not present, try to parse simple preview XML in response_payload
    const parsedLines = React.useMemo<LineItemLocal[]>(() => {
      if (inv.lines && inv.lines.length > 0)
        return inv.lines as unknown as LineItemLocal[];
      const raw =
        inv.response_payload ?? (inv.request_payload as unknown) ?? null;
      if (!raw || typeof raw !== 'string') return [];
      try {
        const doc = new DOMParser().parseFromString(raw, 'application/xml');
        const itemNodes = Array.from(doc.getElementsByTagName('Item'));
        return itemNodes.map(n => {
          const desc =
            n.getElementsByTagName('Description')[0]?.textContent ?? '';
          const qty =
            parseFloat(
              n.getElementsByTagName('Quantity')[0]?.textContent ?? '0',
            ) || 0;
          const unit =
            parseFloat(
              n.getElementsByTagName('UnitPrice')[0]?.textContent ?? '0',
            ) || 0;
          const total =
            parseFloat(
              n.getElementsByTagName('TotalPrice')[0]?.textContent ?? '0',
            ) || 0;
          return {
            description: desc,
            qty,
            unit_price: unit,
            dpp: total,
            vat: 0,
          };
        });
      } catch {
        return [];
      }
    }, [inv.lines, inv.response_payload, inv.request_payload]);

    const subtotal =
      parsedLines?.reduce((a, b) => a + (b.dpp ?? 0), 0) ?? inv.dpp_total;
    const totalVat =
      parsedLines?.reduce((a, b) => a + (b.vat ?? 0), 0) ?? inv.vat_total;
    return (
      <div className='space-y-3'>
        <div className='grid grid-cols-2 gap-3 text-[12px]'>
          <div className='space-y-0.5'>
            <div>
              <span className='text-slate-500'>Invoice:</span>{' '}
              <span className='font-medium'>{inv.invoice_number}</span>
            </div>
            <div>
              <span className='text-slate-500'>Date:</span>{' '}
              <span className='font-medium'>{inv.invoice_date}</span>
            </div>
            <div>
              <span className='text-slate-500'>Customer:</span>{' '}
              <span className='font-medium'>{inv.customer_name}</span>
            </div>
            {showSerial && (
              <div>
                <span className='text-slate-500'>Serial:</span>{' '}
                <span className='font-medium'>{inv.serial_number || '—'}</span>
              </div>
            )}
          </div>
          <div className='space-y-0.5'>
            {/* Taxpayer / Branch / Period removed from detail view */}
            {showXmlStatus && (
              <div>
                <span className='text-slate-500'>XML:</span>{' '}
                {(() => {
                  const displayXmlStatus =
                    inv.preview_payload == null &&
                    inv.xml_status !== 'GENERATED'
                      ? ('NOT_GENERATED' as XmlStatus)
                      : (inv.xml_status as XmlStatus);
                  return (
                    <span
                      className={`inline-block rounded px-2 py-0.5 ${
                        density === 'COMPACT' ? 'text-[9px]' : 'text-[10px]'
                      } font-semibold ${badgeForXml(displayXmlStatus)}`}
                    >
                      {displayXmlStatus}
                    </span>
                  );
                })()}
              </div>
            )}
          </div>
        </div>

        <div className='overflow-x-auto'>
          <table className={`w-full ${tableTextClass} border-collapse`}>
            <thead>
              <tr className='bg-slate-100 text-slate-700'>
                <th className='border px-2 py-1 text-left'>#</th>
                <th className='border px-2 py-1 text-left'>Description</th>
                <th className='border px-2 py-1 text-right'>Qty</th>
                <th className='border px-2 py-1 text-right'>Unit Price</th>
                <th className='border px-2 py-1 text-right'>DPP</th>
                <th className='border px-2 py-1 text-right'>VAT</th>
              </tr>
            </thead>
            <tbody>
              {(parsedLines || []).map((ln, i) => (
                <tr key={i}>
                  <td className={`border px-2 ${denseRowClass}`}>{i + 1}</td>
                  <td className={`border px-2 ${denseRowClass}`}>
                    {ln.description}
                  </td>
                  <td className={`border px-2 ${denseRowClass} text-right`}>
                    {fmt(ln.qty)}
                  </td>
                  <td className={`border px-2 ${denseRowClass} text-right`}>
                    Rp {fmt(ln.unit_price)}
                  </td>
                  <td className={`border px-2 ${denseRowClass} text-right`}>
                    Rp {fmt(ln.dpp)}
                  </td>
                  <td className={`border px-2 ${denseRowClass} text-right`}>
                    Rp {fmt(ln.vat)}
                  </td>
                </tr>
              ))}
              {(!parsedLines || parsedLines.length === 0) && (
                <tr>
                  <td
                    className='border px-2 py-4 text-center text-slate-500'
                    colSpan={6}
                  >
                    No line items
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr>
                <td
                  className='border px-2 py-1 text-right font-medium'
                  colSpan={4}
                >
                  Subtotal
                </td>
                <td className='border px-2 py-1 text-right font-medium'>
                  Rp {fmt(subtotal)}
                </td>
                <td className='border px-2 py-1 text-right font-medium'>
                  Rp {fmt(totalVat)}
                </td>
              </tr>
              <tr>
                <td
                  className='border px-2 py-1 text-right font-semibold'
                  colSpan={4}
                >
                  Grand Total
                </td>
                <td
                  className='border px-2 py-1 text-right font-semibold'
                  colSpan={2}
                >
                  Rp {fmt(inv.grand_total)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {inv.status_id === 'DRAFT' && watermarkDraft && (
          <div className='text-center text-3xl font-extrabold text-rose-400 opacity-20 mt-8 select-none'>
            DRAFT
          </div>
        )}
      </div>
    );
  };

  const SignatureBlock = () => {
    if (!showSignBlock) return null;
    return (
      <div className='mt-6 grid grid-cols-2 gap-8 text-[12px]'>
        <div>
          <div>Prepared by,</div>
          <div className='mt-10 font-medium'>{preparedBy}</div>
        </div>
        <div className='text-right'>
          <div>Approved by,</div>
          <div className='mt-10 font-medium'>{approvedBy}</div>
        </div>
      </div>
    );
  };

  const CoverPage = () => {
    // Taxpayer / Branch / Period removed from cover
    const legend = [
      ['GENERATED', 'Sudah digenerate XML & siap upload'],
      ['VALID', 'Sudah valid, belum digenerate'],
      ['ERROR', 'Tidak valid untuk generate (cek serial / nilai)'],
      ['NOT_GENERATED', 'Belum diproses'],
    ] as const;

    return (
      <div className='p-6'>
        <div className='text-2xl font-bold mb-1'>e-Faktur Output — Cover</div>
        <div className='text-sm text-slate-600 mb-6'>
          <span className='font-medium'>
            Printed: {location}, {printDate}
          </span>
        </div>

        <div className='grid sm:grid-cols-2 gap-4 mb-4 text-sm'>
          <div className='rounded border p-4'>
            <div className='font-semibold mb-2'>Summary</div>
            <div className='space-y-1'>
              <div>
                Invoices: <span className='font-semibold'>{totals.count}</span>
              </div>
              <div>
                DPP: <span className='font-semibold'>Rp {fmt(totals.dpp)}</span>
              </div>
              <div>
                VAT: <span className='font-semibold'>Rp {fmt(totals.vat)}</span>
              </div>
              <div>
                Grand Total:{' '}
                <span className='font-semibold'>Rp {fmt(totals.grand)}</span>
              </div>
            </div>
          </div>
          <div className='rounded border p-4'>
            <div className='font-semibold mb-2'>Legend</div>
            <ul className='list-disc pl-5 space-y-1'>
              {legend.map(([label, desc]) => (
                <li key={label}>
                  <span className='font-medium'>{label}</span> — {desc}
                </li>
              ))}
              {!includeDraft && (
                <li>
                  <span className='font-medium'>DRAFT</span> — Excluded (centang
                  “Include DRAFT” untuk melihat)
                </li>
              )}
            </ul>
          </div>
        </div>

        <SignatureBlock />
      </div>
    );
  };

  /* ========= Print container ========= */
  const PrintArea = (
    <div
      id='print-root'
      className='[&>.page]:break-after-[page] [&>.page:last-child]:break-after-auto'
    >
      {mode === 'COVER_SUMMARY' && (
        <div className='page p-6'>
          <CoverPage />
        </div>
      )}

      {pages.map((pg, i) => (
        <div key={i} className='page p-6'>
          <PageHeader title={pg.title} />
          <div className='mt-3' />
          {mode === 'DETAIL' ? (
            <DetailInvoice inv={pg.rows[0]} />
          ) : (
            <SummaryTable rows={pg.rows} />
          )}
          <SignatureBlock />
        </div>
      ))}

      {pages.length === 0 && mode !== 'COVER_SUMMARY' && (
        <div className='page p-6'>
          <PageHeader title='Summary' />
          <div className='mt-8 text-center text-slate-500'>No data</div>
        </div>
      )}
    </div>
  );

  /* ========= Cover preview modal ========= */
  const [showCoverPreview, setShowCoverPreview] = useState(false);

  return (
    <div className='space-y-6'>
      {/* Heading */}
      <div className='space-y-1'>
        <h1 className='text-xl font-semibold'>Print (e-Faktur Output)</h1>
        <p className='text-sm text-slate-600'>
          Cetak daftar dan/atau detail invoice e-Faktur Output — lengkap dengan
          grouping, paging, dan blok tanda tangan.
        </p>
      </div>

      {/* Toolbar & live preview (screen only) */}
      <div className='print:hidden'>
        {ScreenHeader}

        <div className='mt-4 rounded border bg-white'>
          <div className='p-4'>
            <div className='text-sm text-slate-600 mb-2'>
              Preview (layout mirip hasil print)
            </div>
            <div className='border rounded overflow-hidden'>
              <div className='bg-slate-50 px-3 py-2 text-xs text-slate-600'>
                A4 ·{' '}
                {mode === 'DETAIL'
                  ? '1 invoice / halaman'
                  : `${rowsPerPage} rows / halaman`}
              </div>
              <div className='max-h-[70vh] overflow-auto'>{PrintArea}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Print-only area */}
      <div className='hidden print:block'>{PrintArea}</div>

      {/* Cover preview modal */}
      <Transition appear show={showCoverPreview} as={Fragment}>
        <Dialog
          open={showCoverPreview}
          onClose={() => setShowCoverPreview(false)}
          as='div'
        >
          <div className='fixed inset-0 z-[998] bg-[black]/60 overflow-y-auto'>
            <div className='flex min-h-screen items-start justify-center px-4'>
              <Dialog.Panel className='panel my-8 w-full max-w-3xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
                <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                  <h5 className='text-lg font-bold'>Cover Preview</h5>
                  <button
                    onClick={() => setShowCoverPreview(false)}
                    className='text-white-dark hover:text-dark'
                  >
                    <IconX />
                  </button>
                </div>
                <div className='p-5'>
                  <CoverPage />
                </div>
              </Dialog.Panel>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
};

export default ComponentPrint;
