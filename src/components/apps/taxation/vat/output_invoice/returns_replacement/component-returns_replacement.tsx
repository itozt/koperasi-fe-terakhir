'use client';
import { Dialog, Transition } from '@headlessui/react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Check,
  DownloadCloud,
  Eye as LucideEye,
  FileMinus,
  FileText,
  Printer as LucidePrinter,
  Trash2,
  UploadCloud,
  X as LucideX,
} from 'lucide-react';
import React, { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import Swal from 'sweetalert2';

import { useDownloadErrorsOutputInvoice } from '@/hooks/taxation/vat/output_invoice/draft/useDownloadErrorsOutputInvoice';
import { useGetAllOutputInvoice } from '@/hooks/taxation/vat/output_invoice/draft/useGetAllOutputInvoice';
import type {
  TaxInvoiceAdjustmentEntity,
  TaxInvoiceAdjustmentInputForm,
} from '@/hooks/taxation/vat/output_invoice/returns_replacments/types';
import { useBulkCreateTaxInvoiceAdjustments } from '@/hooks/taxation/vat/output_invoice/returns_replacments/useBulkCreateTaxInvoiceAdjustments';
import { useCreateTaxInvoiceAdjustment } from '@/hooks/taxation/vat/output_invoice/returns_replacments/useCreateTaxInvoiceAdjustment';
import { useEnqueueTaxInvoiceAdjustmentOne } from '@/hooks/taxation/vat/output_invoice/returns_replacments/useEnqueueTaxInvoiceAdjustmentOne';
import { useEnqueueTaxInvoiceAdjustments } from '@/hooks/taxation/vat/output_invoice/returns_replacments/useEnqueueTaxInvoiceAdjustments';
import { useExportTaxInvoiceAdjustmentsXml } from '@/hooks/taxation/vat/output_invoice/returns_replacments/useExportTaxInvoiceAdjustmentsXml';
import { useGenerateTaxInvoiceAdjustmentOne } from '@/hooks/taxation/vat/output_invoice/returns_replacments/useGenerateTaxInvoiceAdjustmentOne';
import { useGenerateTaxInvoiceAdjustments } from '@/hooks/taxation/vat/output_invoice/returns_replacments/useGenerateTaxInvoiceAdjustments';
import { useGetAllTaxInvoiceAdjustments } from '@/hooks/taxation/vat/output_invoice/returns_replacments/useGetAllTaxInvoiceAdjustments';
import { usePreviewTaxInvoiceAdjustment } from '@/hooks/taxation/vat/output_invoice/returns_replacments/usePreviewTaxInvoiceAdjustment';
import useSoftDeleteTaxInvoiceAdjustment from '@/hooks/taxation/vat/output_invoice/returns_replacments/useSoftDeleteTaxInvoiceAdjustment';
import { useUngenerateTaxInvoiceAdjustments } from '@/hooks/taxation/vat/output_invoice/returns_replacments/useUngenerateTaxInvoiceAdjustments';
import { useValidateTaxInvoiceAdjustments } from '@/hooks/taxation/vat/output_invoice/returns_replacments/useValidateTaxInvoiceAdjustments';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

import { getInvoiceTypeFromSerial } from '../serial_ranges/_components/utils';

type InvoiceStatus = 'DRAFT' | 'APPROVED' | 'POSTED' | 'CANCELLED';

type Invoice = {
  id: string;
  invoice_number: string;
  invoice_date: string;
  customer_name: string;
  dpp_total: number;
  vat_total: number;
  grand_total: number;
  status: InvoiceStatus;
};

type XmlStatus = 'NOT_GENERATED' | 'VALID' | 'ERROR' | 'GENERATED';

type AdjustmentDraft = {
  id: string;
  type: 'RETURN' | 'REPLACEMENT';
  original_id: string;
  reason: string;
  created_at: string;
  return_dpp?: number;
  return_vat?: number;
  doc_date?: string;
  new_invoice_date?: string;
  new_customer_name?: string;
  new_dpp_total?: number;
  new_vat_total?: number;
  new_grand_total?: number;
  xml_status?: XmlStatus;
  xml_errors?: string[];
  xml_content?: string | null;
  original?: Invoice;
};

const today = () => new Date().toISOString().slice(0, 10);
const fmt = (v: number | null | undefined) =>
  Intl.NumberFormat('id-ID').format(v ?? 0);
const pct11 = (v: number) => Math.round((v * 11) / 100);
// server generates IDs for persisted adjustments; no client-side id generator needed

function escapeXml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function downloadText(filename: string, content: string, mime = 'text/plain') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
const downloadStringAsFile = (content: string, filename: string) => {
  const b = new Blob([content], { type: 'application/xml;charset=utf-8;' });
  const url = URL.createObjectURL(b);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 300);
};
function buildXml(drafts: AdjustmentDraft[]) {
  const lines: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<ReturnsReplacement>',
  ];
  for (const d of drafts) {
    lines.push(`  <Draft id="${escapeXml(d.id)}" type="${d.type}">`);
    lines.push(`    <Original>${escapeXml(d.original_id)}</Original>`);
    lines.push(`    <Reason>${escapeXml(d.reason || '')}</Reason>`);
    if (d.type === 'RETURN') {
      lines.push(`    <ReturnDPP>${d.return_dpp ?? 0}</ReturnDPP>`);
      lines.push(`    <ReturnVAT>${d.return_vat ?? 0}</ReturnVAT>`);
      lines.push(`    <DocDate>${escapeXml(d.doc_date || '')}</DocDate>`);
    } else {
      lines.push(
        `    <NewInvoiceDate>${escapeXml(
          d.new_invoice_date || '',
        )}</NewInvoiceDate>`,
      );
      lines.push(
        `    <NewCustomer>${escapeXml(
          d.new_customer_name || '',
        )}</NewCustomer>`,
      );
      lines.push(`    <NewDPP>${d.new_dpp_total ?? 0}</NewDPP>`);
      lines.push(`    <NewVAT>${d.new_vat_total ?? 0}</NewVAT>`);
      lines.push(`    <NewGrand>${d.new_grand_total ?? 0}</NewGrand>`);
    }
    lines.push('  </Draft>');
  }
  lines.push('</ReturnsReplacement>');
  return lines.join('\n');
}

// Present a server-side batch failure payload (shape: { failed: [{ id, error }] })
function presentServerFailedList(
  failed: Array<{ id: string; error: string }>,
  invoicesList: Invoice[] = [],
  title = 'Server reported failures',
) {
  try {
    if (!Array.isArray(failed) || !failed.length) {
      Swal.fire('Error', 'Operation failed', 'error');
      return;
    }
    const escapeHtml = (s: string) =>
      String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    const html = failed
      .map(f => {
        const inv = invoicesList.find(i => i.id === f.id);
        const label = inv ? `${inv.invoice_number} (${inv.id})` : f.id;
        return `<div style="margin-bottom:8px"><strong>${escapeHtml(
          label,
        )}</strong><div style="margin:6px 0 0 6px">${escapeHtml(
          f.error,
        )}</div></div>`;
      })
      .join('');

    Swal.fire({
      title,
      html: `<div style="text-align:left">${html}</div>`,
      icon: 'warning',
      width: 640,
    });
  } catch {
    Swal.fire('Error', 'Operation failed', 'error');
  }
}

function getFailedFromError(
  err: unknown,
): Array<{ id: string; error: string }> | null {
  try {
    if (!err || typeof err !== 'object') return null;
    const eObj = err as Record<string, unknown>;
    const resp = eObj['response'] as Record<string, unknown> | undefined;
    const data = (resp && resp['data']) ?? eObj['data'] ?? null;
    if (!data || typeof data !== 'object') return null;
    const dObj = data as Record<string, unknown>;
    const failed = dObj['failed'];
    if (!Array.isArray(failed)) return null;
    const out: Array<{ id: string; error: string }> = [];
    for (const it of failed as unknown[]) {
      if (!it || typeof it !== 'object') continue;
      const r = it as Record<string, unknown>;
      const id = typeof r['id'] === 'string' ? r['id'] : String(r['id'] ?? '');
      const error =
        typeof r['error'] === 'string' ? r['error'] : String(r['error'] ?? '');
      out.push({ id, error });
    }
    return out.length ? out : null;
  } catch {
    return null;
  }
}

// No hard-coded invoice data in this module.
// In production, load invoices via API and set with `setInvoices`.

function mapEntityToInvoice(ent: unknown): Invoice {
  const e = ent as Record<string, unknown>;
  const id = String((e['id'] as unknown) ?? '');
  const invoice_number = String((e['invoice_number'] as unknown) ?? '');
  // safe nested access for customer name
  let customer_name = '';
  try {
    const relDown = e['relatedSalesDownPaymentInvoice'] as unknown as
      | { data?: Record<string, unknown> }
      | undefined;
    const relSales = e['relatedSalesInvoice'] as unknown as
      | { data?: Record<string, unknown> }
      | undefined;
    const dataDown = relDown?.data;
    const dataSales = relSales?.data;
    const salesOrder = (dataDown?.salesOrder ?? dataSales?.salesOrder) as
      | Record<string, unknown>
      | undefined;
    const cust = salesOrder?.customer as Record<string, unknown> | undefined;
    customer_name = String(
      (cust && cust['name']) ??
        dataDown?.invoice_number ??
        dataSales?.invoice_number ??
        e['notes'] ??
        '',
    );
  } catch {
    customer_name = String(e['notes'] ?? '');
  }
  // prefer nested amounts if present
  const relDown = e['relatedSalesDownPaymentInvoice'] as unknown as
    | { data?: Record<string, unknown> }
    | undefined;
  const relSales = e['relatedSalesInvoice'] as unknown as
    | { data?: Record<string, unknown> }
    | undefined;
  const dataDown = relDown?.data;
  const dataSales = relSales?.data;
  const dpp_total =
    Number(
      (dataDown?.sub_total ??
        dataSales?.sub_total ??
        e['sub_total'] ??
        e['dpp_total']) as unknown,
    ) || 0;
  // try tax fields from salesOrder or backend fields
  const salesOrderObj = (dataDown?.salesOrder ?? dataSales?.salesOrder) as
    | Record<string, unknown>
    | undefined;
  const vat_from_salesOrder =
    Number((salesOrderObj?.['tax'] as unknown) ?? 0) || 0;
  const vat_total =
    Number((e['tax'] ?? e['vat_total'] ?? vat_from_salesOrder) as unknown) || 0;
  const grand_total =
    Number(
      (dataDown?.total ??
        dataSales?.total ??
        e['total'] ??
        e['grand_total']) as unknown,
    ) || 0;
  const status =
    (String((e['upload_status'] as unknown) ?? 'APPROVED') as InvoiceStatus) ||
    'APPROVED';
  // pick invoice_date from nested data if available, otherwise created_date
  const invoice_date = String(
    ((dataDown?.invoice_date ??
      dataSales?.invoice_date ??
      e['invoice_date'] ??
      e['created_date']) as unknown) ?? '',
  ).slice(0, 10);
  return {
    id,
    invoice_number,
    invoice_date,
    customer_name,
    dpp_total,
    vat_total,
    grand_total,
    status,
  };
}

const IconBtn: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  children,
  className = '',
  ...props
}) => (
  <button
    {...props}
    className={`inline-flex items-center justify-center rounded p-2 ${className}`}
  >
    {children}
  </button>
);

const ComponentReturnsReplacement: React.FC = () => {
  const printRef = useRef<HTMLDivElement | null>(null);

  // invoices loaded from API
  const { data: invoiceData, isLoading: invoicesLoading } =
    useGetAllOutputInvoice();
  const [drafts, setDrafts] = useState<AdjustmentDraft[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [retModal, setRetModal] = useState({
    open: false as boolean,
    inv: null as Invoice | null,
    dpp: '',
    date: today(),
    reason: '',
  });
  const [repModal, setRepModal] = useState({
    open: false as boolean,
    inv: null as Invoice | null,
    date: today(),
    serial: '',
    customer: '',
    dpp: '',
    vat: '',
    grand: '',
    reason: '',
  });
  const [previewXmlContent, setPreviewXmlContent] = useState<string | null>(
    null,
  );
  // confirmation modal state for critical actions (enqueue/export/remove/validate)
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    action?: 'enqueue-one' | 'enqueue-batch' | 'export' | 'remove' | 'validate';
    targets?: AdjustmentDraft[] | null;
    row?: AdjustmentDraft | null;
  }>({ open: false, action: undefined, targets: null, row: null });
  // track currently processing single-item enqueue to disable the per-row button
  const [currentEnqueueingId, setCurrentEnqueueingId] = useState<string | null>(
    null,
  );
  const [confirmProcessing, setConfirmProcessing] = useState(false);

  // api hooks
  const validateAdjMut = useValidateTaxInvoiceAdjustments();
  // preview/export for output invoices available via other hooks if needed
  const downloadErrorsMut = useDownloadErrorsOutputInvoice();
  const enqueueAdjMut = useEnqueueTaxInvoiceAdjustments();
  const enqueueAdjOneMut = useEnqueueTaxInvoiceAdjustmentOne();
  const createAdjMut = useCreateTaxInvoiceAdjustment();
  const bulkCreateAdjMut = useBulkCreateTaxInvoiceAdjustments();
  const previewAdjMut = usePreviewTaxInvoiceAdjustment();
  const exportAdjXmlMut = useExportTaxInvoiceAdjustmentsXml();
  const generateAdjOneMut = useGenerateTaxInvoiceAdjustmentOne();
  const bulkGenerateMut = useGenerateTaxInvoiceAdjustments();
  const softDeleteAdjMut = useSoftDeleteTaxInvoiceAdjustment();
  const bulkUngenerateMut = useUngenerateTaxInvoiceAdjustments();
  // request all adjustments (size=0 interpreted as no limit by backend)
  const adjustmentsParams = useMemo(() => ({ page: 1, size: 0 }), []);
  const { data: adjustmentsData } =
    useGetAllTaxInvoiceAdjustments(adjustmentsParams);
  const queryClient = useQueryClient();

  const selectedDrafts = useMemo(
    () => drafts.filter(d => selectedIds.has(d.id)),
    [drafts, selectedIds],
  );

  const invoices = useMemo(() => {
    const invsRaw = (invoiceData || []) as unknown[];
    return invsRaw.map(mapEntityToInvoice);
  }, [invoiceData]);

  // helper: try to locate any serial-like field on the raw invoice data (search invoiceData)
  const findSerialOnRaw = (origId: string): string | null => {
    try {
      const rawList = invoiceData as unknown as unknown[] | undefined;
      if (!rawList || !Array.isArray(rawList)) return null;
      const found = rawList.find(
        (r: unknown) =>
          typeof r === 'object' &&
          r !== null &&
          String((r as Record<string, unknown>)['id']) === String(origId),
      ) as Record<string, unknown> | undefined;
      if (!found) return null;
      for (const k of Object.keys(found)) {
        if (k.toLowerCase().includes('serial')) {
          const v = (found as Record<string, unknown>)[k];
          if (v !== null && v !== undefined && String(v).trim() !== '')
            return String(v);
        }
      }
      const maybeNested = (found as Record<string, unknown>)['payload'] as
        | Record<string, unknown>
        | undefined;
      if (maybeNested) {
        for (const k of Object.keys(maybeNested)) {
          if (k.toLowerCase().includes('serial')) {
            const v = maybeNested[k];
            if (v !== null && v !== undefined && String(v).trim() !== '')
              return String(v);
          }
        }
      }
      return null;
    } catch {
      return null;
    }
  };

  // determine which original invoices already have adjustments
  // adjustmentsData is read elsewhere to populate server-side drafts; we don't
  // need adjustedInvoiceIds now because Return/Replacement actions are always enabled.

  // populate drafts from server adjustments when available
  useEffect(() => {
    // If adjustmentsData is strictly undefined, the query is still loading;
    // otherwise (null, empty array/object) we should update drafts so that
    // server-side deletions are reflected immediately in the UI.
    if (typeof adjustmentsData === 'undefined') return;
    const container = adjustmentsData as unknown;
    const asRecord = (v: unknown): Record<string, unknown> | null =>
      typeof v === 'object' && v !== null
        ? (v as Record<string, unknown>)
        : null;
    const rec = asRecord(container);
    let items: unknown[] = [];
    if (rec) {
      const d = rec['data'];
      const dRec = asRecord(d);
      if (dRec && Array.isArray(dRec['items']))
        items = dRec['items'] as unknown[];
      else if (Array.isArray(d)) items = d as unknown[];
    } else if (Array.isArray(container)) items = container as unknown[];
    // Always update drafts when adjustmentsData changes. If server returns
    // an empty items array, we must still update the UI to reflect that
    // persisted drafts were removed. Preserve any client-only drafts.
    setDrafts(prev => {
      const clientOnly = prev.filter(
        p => p.id.startsWith('ret-') || p.id.startsWith('rep-'),
      );
      const mapped: AdjustmentDraft[] = items.length
        ? items.map((ent: unknown) => {
            const obj = asRecord(ent) ?? (ent as Record<string, unknown>);
            const pd = obj['payload'] as
              | Record<string, unknown>
              | undefined
              | null;
            const base: AdjustmentDraft = {
              id: String(obj['id'] ?? ''),
              type: (String(obj['type'] ?? 'RETURN') === 'REPLACEMENT'
                ? 'REPLACEMENT'
                : 'RETURN') as 'RETURN' | 'REPLACEMENT',
              original_id: String(obj['original_invoice_id'] ?? ''),
              reason: String(obj['reason'] ?? ''),
              created_at: String(
                obj['created_date'] ??
                  obj['createdAt'] ??
                  new Date().toISOString(),
              ),
              xml_status:
                (String(obj['xml_status'] ?? 'NOT_GENERATED') as XmlStatus) ??
                'NOT_GENERATED',
              xml_errors: Array.isArray(obj['xml_errors'])
                ? (obj['xml_errors'] as string[])
                : [],
              original:
                invoices.find(
                  i => i.id === String(obj['original_invoice_id']),
                ) ?? undefined,
            };
            if (base.type === 'RETURN') {
              base.return_dpp = Number((pd && pd['return_dpp']) ?? 0);
              base.return_vat = Number((pd && pd['return_vat']) ?? 0);
              base.doc_date =
                pd && pd['doc_date'] ? String(pd['doc_date']) : undefined;
            } else {
              base.new_invoice_date =
                pd && pd['new_invoice_date']
                  ? String(pd['new_invoice_date'])
                  : undefined;
              base.new_customer_name =
                pd && pd['new_customer_name']
                  ? String(pd['new_customer_name'])
                  : undefined;
              base.new_dpp_total = Number((pd && pd['new_dpp_total']) ?? 0);
              base.new_vat_total = Number((pd && pd['new_vat_total']) ?? 0);
              base.new_grand_total = Number((pd && pd['new_grand_total']) ?? 0);
            }
            return base;
          })
        : [];
      // merge server drafts (mapped) with any existing client-only drafts
      const merged = [...mapped];
      for (const c of clientOnly)
        if (!merged.some(m => m.id === c.id)) merged.push(c);
      return merged;
    });
  }, [adjustmentsData, invoices]);

  const toggleSelect = (id: string) =>
    setSelectedIds(prev => {
      const s = new Set(prev);
      if (s.has(id)) s.delete(id);
      else s.add(id);
      return s;
    });

  const openReturn = (inv: Invoice) =>
    setRetModal({ open: true, inv, dpp: '', date: today(), reason: '' });
  const saveReturn = () => {
    if (!retModal.inv) return;
    const inv = retModal.inv;
    if (!inv) return;
    // persist to server
    const dpp = Number(retModal.dpp || 0);
    const vat = pct11(dpp);
    (async () => {
      try {
        const payload: TaxInvoiceAdjustmentInputForm = {
          type: 'RETURN',
          original_invoice_id: inv.id,
          reason: retModal.reason || 'Return',
          payload: {
            return_dpp: dpp,
            return_vat: vat,
            doc_date: retModal.date,
          },
        };
        const ent = (await createAdjMut.mutateAsync(
          payload,
        )) as TaxInvoiceAdjustmentEntity;
        const pd = (ent.payload as Record<string, unknown> | null) ?? null;
        const row: AdjustmentDraft = {
          id: ent.id,
          type: ent.type,
          original_id: ent.original_invoice_id,
          reason: ent.reason ?? payload.reason ?? '',
          created_at: ent.created_date ?? new Date().toISOString(),
          return_dpp: Number(pd?.return_dpp ?? dpp),
          return_vat: Number(pd?.return_vat ?? vat),
          doc_date: (pd?.doc_date as string) ?? retModal.date,
          xml_status: (ent.xml_status as XmlStatus) ?? 'NOT_GENERATED',
          xml_errors: Array.isArray(ent.xml_errors)
            ? (ent.xml_errors as string[])
            : [],
          original: inv,
        };
        setDrafts(s => [row, ...s]);
        setRetModal({
          open: false,
          inv: null,
          dpp: '',
          date: today(),
          reason: '',
        });
        Swal.fire('Saved', 'Return draft saved to server.', 'success');
      } catch (err) {
        const e = err as Error | undefined;
        Swal.fire('Error', e?.message || 'Create failed', 'error');
      }
    })();
  };

  const openReplacement = (inv: Invoice) =>
    setRepModal({
      open: true,
      inv,
      date: today(),
      serial: '',
      customer: '',
      dpp: String(inv.dpp_total),
      vat: String(inv.vat_total),
      grand: String(inv.grand_total),
      reason: '',
    });
  const saveReplacement = () => {
    if (!repModal.inv) return;
    const inv = repModal.inv;
    if (!inv) return;
    const dpp = Number(repModal.dpp || 0);
    const vat = Number(repModal.vat || 0);
    const grand = Number(repModal.grand || 0);
    (async () => {
      try {
        const payload: TaxInvoiceAdjustmentInputForm = {
          type: 'REPLACEMENT',
          original_invoice_id: inv.id,
          reason: repModal.reason || 'Replacement',
          payload: {
            new_invoice_date: repModal.date,
            new_customer_name: repModal.customer,
            new_dpp_total: dpp,
            new_vat_total: vat,
            new_grand_total: grand,
            serial: repModal.serial || null,
          },
        };
        const ent = (await createAdjMut.mutateAsync(
          payload,
        )) as TaxInvoiceAdjustmentEntity;
        const pd = (ent.payload as Record<string, unknown> | null) ?? null;
        const row: AdjustmentDraft = {
          id: ent.id,
          type: ent.type,
          original_id: ent.original_invoice_id,
          reason: ent.reason ?? payload.reason ?? '',
          created_at: ent.created_date ?? new Date().toISOString(),
          new_invoice_date: (pd?.new_invoice_date as string) ?? repModal.date,
          new_customer_name:
            (pd?.new_customer_name as string) ?? repModal.customer,
          new_dpp_total: Number(pd?.new_dpp_total ?? dpp),
          new_vat_total: Number(pd?.new_vat_total ?? vat),
          new_grand_total: Number(pd?.new_grand_total ?? grand),
          xml_status: (ent.xml_status as XmlStatus) ?? 'NOT_GENERATED',
          xml_errors: Array.isArray(ent.xml_errors)
            ? (ent.xml_errors as string[])
            : [],
          original: inv,
        };
        setDrafts(s => [row, ...s]);
        setRepModal({
          open: false,
          inv: null,
          date: today(),
          serial: '',
          customer: '',
          dpp: '',
          vat: '',
          grand: '',
          reason: '',
        });
        Swal.fire('Saved', 'Replacement draft saved to server.', 'success');
      } catch (err) {
        const e = err as Error | undefined;
        Swal.fire('Error', e?.message || 'Create failed', 'error');
      }
    })();
  };

  const removeDrafts = (targets: AdjustmentDraft[] = []) => {
    const ids = targets.length
      ? targets.map(t => t.id)
      : Array.from(selectedIds);
    if (!ids.length)
      return Swal.fire('Info', 'Select draft(s) to remove.', 'info');
    setDrafts(s => s.filter(d => !ids.includes(d.id)));
    setSelectedIds(new Set());
    // ensure server-backed data is refreshed after deletions
    try {
      void queryClient.invalidateQueries({
        queryKey: ['listTaxInvoiceAdjustments'],
      });
      void queryClient.invalidateQueries({
        queryKey: ['taxInvoiceAdjustmentsByOriginal'],
      });
    } catch {
      // ignore refetch errors here; we already updated local state optimistically
    }
    Swal.fire('Removed', `${ids.length} draft(s) removed.`, 'success');
  };
  const validateDrafts = async (targets: AdjustmentDraft[] = []) => {
    const t = targets.length ? targets : selectedDrafts;
    if (!t.length) return Swal.fire('Info', 'Select draft(s) first.', 'info');

    // For server-side validation we pass original invoice ids (grouped by flow).
    try {
      // call adjustment validation endpoint (batch). Determine flow by inspecting selected drafts.
      const flows = Array.from(
        new Set(
          t.map(x => (x.type === 'REPLACEMENT' ? 'replacement' : 'returns')),
        ),
      );
      // If mixed types selected, validate per-flow sequentially and merge results.
      let combinedResp: unknown[] = [];
      for (const f of flows) {
        const idsForFlow = t
          .filter(
            x => (x.type === 'REPLACEMENT' ? 'replacement' : 'returns') === f,
          )
          .map(x => x.original_id);
        const resp = await validateAdjMut.mutateAsync({
          ids: idsForFlow,
          flow: f as 'returns' | 'replacement',
        });
        if (!resp) continue;
        if (Array.isArray(resp))
          combinedResp = combinedResp.concat(resp as unknown[]);
        else if (Array.isArray((resp as Record<string, unknown>).data))
          combinedResp = combinedResp.concat(
            (resp as Record<string, unknown>).data as unknown[],
          );
      }
      const resp = combinedResp;
      // resp can be: { data: [...] } or [...] or { isSuccess, message, status, data: [...] }
      let arr: unknown[] = [];
      type UnknownObj = Record<string, unknown>;
      if (!resp) arr = [];
      else if (Array.isArray(resp)) arr = resp as unknown[];
      else if (Array.isArray((resp as UnknownObj).data))
        arr = (resp as UnknownObj).data as unknown[];
      else if (Array.isArray((resp as UnknownObj).items))
        arr = (resp as UnknownObj).items as unknown[];

      const errorsMap = new Map<string, string[]>();
      for (const item of arr) {
        const rec = (item as Record<string, unknown>) ?? {};
        const id =
          typeof rec['id'] === 'string'
            ? (rec['id'] as string)
            : String(rec['id'] ?? '');
        const errs = Array.isArray(rec['errors'])
          ? (rec['errors'] as unknown[]).map(x => String(x))
          : [];
        if (id) errorsMap.set(id, errs as string[]);
      }

      // If server complains about missing 'serial' but original invoice already contains serial info,
      // remove that specific message to avoid false positive.
      const findSerialOnRaw = (origId: string): string | null => {
        try {
          const rawList = invoiceData as unknown as unknown[] | undefined;
          if (!rawList || !Array.isArray(rawList)) return null;
          const found = rawList.find(
            (r: unknown) =>
              typeof r === 'object' &&
              r !== null &&
              String((r as Record<string, unknown>)['id']) === String(origId),
          ) as Record<string, unknown> | undefined;
          if (!found) return null;
          for (const k of Object.keys(found)) {
            if (k.toLowerCase().includes('serial')) {
              const v = (found as Record<string, unknown>)[k];
              if (v !== null && v !== undefined && String(v).trim() !== '')
                return String(v);
            }
          }
          const maybeNested = (found as Record<string, unknown>)['payload'] as
            | Record<string, unknown>
            | undefined;
          if (maybeNested) {
            for (const k of Object.keys(maybeNested)) {
              if (k.toLowerCase().includes('serial')) {
                const v = maybeNested[k];
                if (v !== null && v !== undefined && String(v).trim() !== '')
                  return String(v);
              }
            }
          }
          return null;
        } catch {
          return null;
        }
      };

      for (const [origId, errs] of Array.from(errorsMap.entries())) {
        const serial = findSerialOnRaw(origId);
        if (serial) {
          const filtered = (errs || []).filter(e => !/serial/i.test(String(e)));
          errorsMap.set(origId, filtered as string[]);
        }
      }

      // apply errors to drafts
      setDrafts(prev =>
        prev.map(d => {
          const errs = errorsMap.get(d.original_id) || [];
          // If already generated, keep GENERATED status but record errors
          if (d.xml_status === 'GENERATED') {
            return {
              ...d,
              xml_status: 'GENERATED',
              xml_errors: errs,
            };
          }
          return {
            ...d,
            xml_status: errs.length ? 'ERROR' : 'VALID',
            xml_errors: errs,
          };
        }),
      );

      const errEntries = Array.from(errorsMap.entries()).filter(
        ([, v]) => v && v.length,
      );
      if (!errEntries.length) {
        Swal.fire('Validation', 'All selected drafts are valid.', 'success');
      } else {
        // build an HTML summary for better UX
        const escapeHtml = (s: string) =>
          String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');

        const html = errEntries
          .map(([id, errs]) => {
            const inv = invoices.find(i => i.id === id);
            const label = inv ? `${inv.invoice_number} (${inv.id})` : id;
            const list = (errs || [])
              .map(e => `<li>${escapeHtml(String(e))}</li>`)
              .join('');
            return `<div style="margin-bottom:8px"><strong>${escapeHtml(
              label,
            )}</strong><ul style="margin:6px 0 0 18px">${list}</ul></div>`;
          })
          .join('');
        Swal.fire({
          title: 'Validation errors',
          html: `<div style="text-align:left">${html}</div>`,
          icon: 'warning',
          width: 600,
        });
      }
    } catch (err) {
      const e = err as Error | undefined;
      Swal.fire('Error', e?.message || 'Validation failed', 'error');
    }
  };

  // generate a single draft (client-only or persisted). Prevent generating if
  // xml_status already GENERATED.
  const generateOne = async (row: AdjustmentDraft) => {
    if (!row) return;
    if (row.xml_status === 'GENERATED')
      return Swal.fire('Info', 'XML already generated for this draft.', 'info');
    try {
      if (row.id && (row.id.startsWith('ret-') || row.id.startsWith('rep-'))) {
        const xml = buildXml([row]);
        setDrafts(prev =>
          prev.map(d =>
            d.id === row.id
              ? { ...d, xml_status: 'GENERATED', xml_content: xml }
              : d,
          ),
        );
        Swal.fire('Done', 'XML generated (client).', 'success');
        return;
      }
      // persisted row -> call per-item generate
      const resp = await generateAdjOneMut.mutateAsync({ id: row.id });
      // try to extract XML from response. The backend may return raw XML or an object with { data: string }
      try {
        let xml: string | null = null;
        if (!resp) xml = null;
        else if (typeof resp === 'string') xml = resp as string;
        else if (typeof resp === 'object' && resp !== null) {
          const u = resp as unknown;
          if (typeof (u as { data?: unknown }).data === 'string')
            xml = (u as { data?: string }).data as string;
          else if (u instanceof Blob) {
            // Blob -> read text
            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore
            xml = await (u.text ? u.text() : null);
          }
        }
        if (xml && xml.trim()) {
          // basic heuristic: must contain '<' and '>' and some root tag
          const fileName = `returns_replacement_${new Date()
            .toISOString()
            .slice(0, 10)
            .replace(/-/g, '')}.xml`;
          downloadStringAsFile(xml, fileName);
        }
      } catch {
        // ignore download failures, still treat generation as success
      }
      Swal.fire('Done', 'XML generated.', 'success');
    } catch (err) {
      const e = err as Error | undefined;
      Swal.fire('Error', e?.message || 'Generate failed', 'error');
    }
  };

  const ungenerateOne = async (row: AdjustmentDraft) => {
    if (!row) return;
    if (row.xml_status !== 'GENERATED')
      return Swal.fire('Info', 'Draft has no generated XML.', 'info');
    try {
      if (row.id && (row.id.startsWith('ret-') || row.id.startsWith('rep-'))) {
        // client-only: clear locally
        setDrafts(prev =>
          prev.map(d =>
            d.id === row.id
              ? {
                  ...d,
                  xml_status: undefined,
                  xml_content: null,
                  xml_errors: [],
                }
              : d,
          ),
        );
        Swal.fire('Done', 'XML cleared (client).', 'success');
        return;
      }
      const flow = row.type === 'REPLACEMENT' ? 'replacement' : 'returns';
      await bulkUngenerateMut.mutateAsync({ ids: [row.id], flow });
      // local update optimistic
      setDrafts(prev =>
        prev.map(d =>
          d.id === row.id
            ? { ...d, xml_status: undefined, xml_content: null, xml_errors: [] }
            : d,
        ),
      );
      Swal.fire('Done', 'XML cleared.', 'success');
    } catch (err) {
      const e = err as Error | undefined;
      Swal.fire('Error', e?.message || 'Ungenerate failed', 'error');
    }
  };

  // bulk generate for selected drafts. Will create unsaved drafts first, build
  // client XML for client-only drafts, then call bulk generate for persisted ids.
  const bulkGenerateSelected = async (targets: AdjustmentDraft[] = []) => {
    const t = targets.length ? targets : selectedDrafts;
    if (!t.length) return Swal.fire('Info', 'Select draft(s) first.', 'info');
    const unsaved = t.filter(
      x => x.id.startsWith('ret-') || x.id.startsWith('rep-'),
    );
    try {
      let createdIds: string[] = [];
      // early validation: if any selected persisted draft already GENERATED, abort
      const persisted = t.filter(
        x => !(x.id.startsWith('ret-') || x.id.startsWith('rep-')),
      );
      const already = persisted.filter(
        p => drafts.find(d => d.id === p.id)?.xml_status === 'GENERATED',
      );
      if (already.length)
        return Swal.fire(
          'Info',
          'One or more selected drafts already have generated XML. Ungenerate them first.',
          'info',
        );

      if (unsaved.length) {
        // create server-side persisted drafts in bulk
        const payloads: TaxInvoiceAdjustmentInputForm[] = unsaved.map(u => ({
          type: u.type,
          original_invoice_id: u.original_id,
          reason: u.reason,
          payload:
            u.type === 'RETURN'
              ? {
                  return_dpp: u.return_dpp ?? 0,
                  return_vat: u.return_vat ?? 0,
                  doc_date: u.doc_date,
                }
              : {
                  new_invoice_date: u.new_invoice_date,
                  new_customer_name: u.new_customer_name,
                  new_dpp_total: u.new_dpp_total ?? 0,
                  new_vat_total: u.new_vat_total ?? 0,
                  new_grand_total: u.new_grand_total ?? 0,
                  serial: u.new_customer_name,
                },
        }));
        const created = (await bulkCreateAdjMut.mutateAsync(
          payloads,
        )) as TaxInvoiceAdjustmentEntity[];
        // merge created into drafts
        createdIds = created.map(c => c.id);
        setDrafts(prev => {
          const others = prev.filter(p => !unsaved.some(u => u.id === p.id));
          const mapped = created.map(
            ent =>
              ({
                id: ent.id,
                type: ent.type,
                original_id: ent.original_invoice_id,
                reason: ent.reason ?? '',
                created_at: ent.created_date ?? new Date().toISOString(),
                xml_status: (ent.xml_status as XmlStatus) ?? 'NOT_GENERATED',
                xml_errors: Array.isArray(ent.xml_errors)
                  ? (ent.xml_errors as string[])
                  : [],
                original: prev.find(
                  p => p.original_id === ent.original_invoice_id,
                )?.original,
              }) as AdjustmentDraft,
          );
          return [...mapped, ...others];
        });
        // reflect that client-only ones are now treated as persisted and should be generated by server below
        // will include created ids when computing persisted list below
      }

      // recompute persisted ids grouped by flow
      const persistedIds = t
        .map(x => x.id)
        .filter(id => !(id.startsWith('ret-') || id.startsWith('rep-')))
        // include any newly created ids that replaced client-only drafts
        .concat(
          (typeof createdIds !== 'undefined' ? createdIds : []) as string[],
        );
      const byType = persistedIds.reduce<Record<string, string[]>>(
        (acc, id) => {
          const d = drafts.find(x => x.id === id);
          const key = d?.type === 'REPLACEMENT' ? 'replacement' : 'returns';
          if (!acc[key]) acc[key] = [];
          acc[key].push(id);
          return acc;
        },
        {},
      );

      // call bulk generate per flow and capture first returned XML/blob for download
      let firstResp: unknown = null;
      for (const flowKey of Object.keys(byType)) {
        const idsForFlow = byType[flowKey];
        if (!idsForFlow || !idsForFlow.length) continue;
        const flowTyped = (
          flowKey === 'replacement' ? 'replacement' : 'returns'
        ) as 'returns' | 'replacement';
        try {
          const r = await bulkGenerateMut.mutateAsync({
            ids: idsForFlow,
            flow: flowTyped,
          });
          // bulk generate returns resp.data or a payload; try to detect failed list
          const failed = getFailedFromError(r);
          if (failed && failed.length) {
            presentServerFailedList(
              failed,
              invoices,
              'Generate failed for some items',
            );
            // but continue to next flows
          }
          if (!firstResp && r) firstResp = r;
        } catch (e) {
          const failed = getFailedFromError(e);
          if (failed && failed.length) {
            presentServerFailedList(
              failed,
              invoices,
              'Generate failed for some items',
            );
            continue;
          }
          // continue processing other flows
        }
      }
      // attempt to download returned XML (prefer server response), otherwise fallback to client-only built XML
      try {
        let xmlStr: string | null = null;
        if (firstResp) {
          if (typeof firstResp === 'string') xmlStr = firstResp as string;
          else if (typeof firstResp === 'object' && firstResp !== null) {
            const u = firstResp as unknown;
            if (typeof (u as { data?: unknown }).data === 'string')
              xmlStr = (u as { data?: string }).data as string;
            else if (u instanceof Blob) {
              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
              // @ts-ignore
              xmlStr = await (u.text ? u.text() : null);
            }
          }
        }
        if (!xmlStr && unsaved.length) {
          xmlStr = buildXml(unsaved);
        }
        if (xmlStr) {
          const fileName = `returns_replacement_${new Date()
            .toISOString()
            .slice(0, 10)
            .replace(/-/g, '')}.xml`;
          downloadStringAsFile(xmlStr, fileName);
        }
      } catch {
        // ignore download errors
      }
      // mark client-only drafts as generated locally
      if (unsaved.length) {
        setDrafts(prev =>
          prev.map(d =>
            unsaved.some(u => u.id === d.id)
              ? {
                  ...d,
                  xml_status: 'GENERATED',
                  xml_content: buildXml(unsaved.filter(u => u.id === d.id)),
                }
              : d,
          ),
        );
      }
      Swal.fire('Done', `${t.length} XML(s) generated.`, 'success');
    } catch (err) {
      const e = err as Error | undefined;
      Swal.fire('Error', e?.message || 'Bulk generate failed', 'error');
    }
  };

  // bulk ungenerate selected (clear XML metadata). Only operates on generated items.
  const bulkUngenerateSelected = async (targets: AdjustmentDraft[] = []) => {
    const t = targets.length ? targets : selectedDrafts;
    if (!t.length) return Swal.fire('Info', 'Select draft(s) first.', 'info');
    const toClear = t.filter(d => d.xml_status === 'GENERATED');
    if (!toClear.length)
      return Swal.fire('Info', 'No generated drafts selected.', 'info');
    try {
      const byType = toClear.reduce<Record<string, string[]>>((acc, d) => {
        const key = d.type === 'REPLACEMENT' ? 'replacement' : 'returns';
        if (!acc[key]) acc[key] = [];
        acc[key].push(d.id);
        return acc;
      }, {});
      for (const k of Object.keys(byType)) {
        const idsForFlow = byType[k].filter(
          id => !(id.startsWith('ret-') || id.startsWith('rep-')),
        );
        if (!idsForFlow.length) continue;
        const flowTyped = (k === 'replacement' ? 'replacement' : 'returns') as
          | 'returns'
          | 'replacement';
        await bulkUngenerateMut.mutateAsync({
          ids: idsForFlow,
          flow: flowTyped,
        });
      }
      // clear client-only generated locals
      setDrafts(prev =>
        prev.map(d =>
          d.xml_status === 'GENERATED'
            ? { ...d, xml_status: undefined, xml_content: null, xml_errors: [] }
            : d,
        ),
      );
      Swal.fire('Done', `${toClear.length} XML(s) cleared.`, 'success');
    } catch (err) {
      const e = err as Error | undefined;
      Swal.fire('Error', e?.message || 'Bulk ungenerate failed', 'error');
    }
  };

  const openPreviewXml = (targets: AdjustmentDraft[] = []) => {
    const t = targets.length ? targets : selectedDrafts;
    if (!t.length) return Swal.fire('Info', 'Select draft(s) first.', 'info');
    // attempt server preview when available, otherwise fallback to client build
    if (t.length === 1) {
      (async () => {
        try {
          const adj = t[0];
          // prefer server preview when draft persisted (assume UUID length 36)
          if (adj.id && adj.id.length === 36) {
            const flow = adj.type === 'REPLACEMENT' ? 'replacement' : 'returns';
            const resp = await previewAdjMut.mutateAsync({
              id: adj.id,
              flow: flow as 'returns' | 'replacement',
            });
            const maybe = resp as unknown as { data?: unknown };
            const xml =
              typeof maybe?.data === 'string' ? maybe.data : buildXml(t);
            setPreviewXmlContent(xml);
          } else {
            setPreviewXmlContent(buildXml(t));
          }
        } catch {
          setPreviewXmlContent(buildXml(t));
        }
      })();
    } else {
      setPreviewXmlContent(buildXml(t));
    }
  };

  const downloadErrorsCsv = () => {
    const errorDrafts = drafts.filter(d => d.xml_errors && d.xml_errors.length);
    if (!errorDrafts.length)
      return Swal.fire('Info', 'No errors to export.', 'info');
    // server side download preferred: send original invoice ids
    const invoiceIds = errorDrafts.map(d => d.original_id);
    (async () => {
      try {
        const resp = await downloadErrorsMut.mutateAsync({ invoiceIds });
        const blob = (resp as unknown as { data?: Blob })?.data as
          | Blob
          | undefined;
        if (!blob) throw new Error('No file returned');
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `returns_replacement_errors_${today()}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      } catch (err) {
        const e = err as Error | undefined;
        Swal.fire('Error', e?.message || 'Download failed', 'error');
      }
    })();
  };

  const exportSelectedXml = async (targets: AdjustmentDraft[] = []) => {
    const t = targets.length ? targets : selectedDrafts;
    if (!t.length) return Swal.fire('Info', 'Select draft(s) first.', 'info');
    // ensure all selected drafts are persisted, bulk-create if needed
    const unsaved = t.filter(
      x => x.id.startsWith('ret-') || x.id.startsWith('rep-'),
    );
    try {
      let persistedIds: string[] = t
        .filter(x => !(x.id.startsWith('ret-') || x.id.startsWith('rep-')))
        .map(x => x.id);
      if (unsaved.length) {
        const payloads: TaxInvoiceAdjustmentInputForm[] = unsaved.map(u => ({
          type: u.type,
          original_invoice_id: u.original_id,
          reason: u.reason,
          payload:
            u.type === 'RETURN'
              ? {
                  return_dpp: u.return_dpp ?? 0,
                  return_vat: u.return_vat ?? 0,
                  doc_date: u.doc_date,
                }
              : {
                  new_invoice_date: u.new_invoice_date,
                  new_customer_name: u.new_customer_name,
                  new_dpp_total: u.new_dpp_total ?? 0,
                  new_vat_total: u.new_vat_total ?? 0,
                  new_grand_total: u.new_grand_total ?? 0,
                  serial: u.new_customer_name,
                },
        }));
        const created = await bulkCreateAdjMut.mutateAsync(payloads);
        const createdEntities = created as TaxInvoiceAdjustmentEntity[];
        // replace unsaved drafts in UI with created ones
        setDrafts(prev => {
          const others = prev.filter(p => !unsaved.some(u => u.id === p.id));
          const mapped = createdEntities.map(ent => {
            const found = prev.find(
              p => p.original_id === ent.original_invoice_id,
            );
            const obj: AdjustmentDraft = {
              id: ent.id,
              type: ent.type,
              original_id: ent.original_invoice_id,
              reason: ent.reason ?? '',
              created_at: ent.created_date ?? new Date().toISOString(),
              xml_status: (ent.xml_status as XmlStatus) ?? 'NOT_GENERATED',
              xml_errors: Array.isArray(ent.xml_errors)
                ? (ent.xml_errors as string[])
                : [],
              original: found ? found.original : undefined,
            };
            return obj;
          });
          return [...mapped, ...others];
        });
        persistedIds = persistedIds.concat(createdEntities.map(c => c.id));
      }
      // call export endpoint with persisted adjustment ids
      // group persistedIds by adjustment type
      const byType = persistedIds.reduce<Record<string, string[]>>(
        (acc, id) => {
          const d = drafts.find(x => x.id === id);
          const key = d?.type === 'REPLACEMENT' ? 'replacement' : 'returns';
          if (!acc[key]) acc[key] = [];
          acc[key].push(id);
          return acc;
        },
        {},
      );
      // call export per flow and merge (we'll prompt download for the first returned blob)
      let firstBlob: Blob | null = null;
      for (const flowKey of Object.keys(byType)) {
        const idsForFlow = byType[flowKey];
        if (!idsForFlow || !idsForFlow.length) continue;
        const flowTyped = (
          flowKey === 'replacement' ? 'replacement' : 'returns'
        ) as 'returns' | 'replacement';
        const r = await exportAdjXmlMut.mutateAsync({
          ids: idsForFlow,
          flow: flowTyped,
        });
        // r may be an axios response containing a Blob in r.data or a JSON failed payload
        const failed = getFailedFromError(r);
        if (failed && failed.length) {
          presentServerFailedList(
            failed,
            invoices,
            'Export failed for some items',
          );
          continue;
        }
        const maybeBlob = (r && (r as unknown as { data?: unknown }).data) as
          | Blob
          | undefined;
        if (!firstBlob && maybeBlob) firstBlob = maybeBlob;
      }
      const file = firstBlob as Blob | null;
      if (!file) throw new Error('No file returned');
      const url = URL.createObjectURL(file);
      const a = document.createElement('a');
      a.href = url;
      a.download = `returns_replacement_${today().replace(/-/g, '')}.xml`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      Swal.fire('Done', 'XML exported', 'success');
    } catch (err) {
      const e = err as Error | undefined;
      Swal.fire('Error', e?.message || 'Export failed', 'error');
    }
  };

  const enqueueSelected = async (targets: AdjustmentDraft[] = []) => {
    const t = targets.length ? targets : selectedDrafts;
    if (!t.length) return Swal.fire('Info', 'Select draft(s) first.', 'info');
    const ids = t.map(d => d.id);
    // Prevent enqueue of client-only (unsaved) drafts or already-generated docs.
    const hasUnsaved = t.some(
      d => d.id.startsWith('ret-') || d.id.startsWith('rep-'),
    );
    if (hasUnsaved)
      return Swal.fire(
        'Info',
        'Save selected drafts before enqueueing them.',
        'info',
      );
    const hasGenerated = t.some(d => d.xml_status === 'GENERATED');
    if (hasGenerated)
      return Swal.fire(
        'Info',
        'Ungenerate selected drafts before enqueueing them.',
        'info',
      );
    try {
      // group ids by draft type and enqueue per-flow
      const byType = t.reduce<Record<string, string[]>>((acc, d) => {
        const key = d.type === 'REPLACEMENT' ? 'replacement' : 'returns';
        if (!acc[key]) acc[key] = [];
        acc[key].push(d.id);
        return acc;
      }, {});
      for (const k of Object.keys(byType)) {
        const idsForFlow = byType[k];
        if (!idsForFlow.length) continue;
        const flowTyped = (k === 'replacement' ? 'replacement' : 'returns') as
          | 'returns'
          | 'replacement';
        try {
          await enqueueAdjMut.mutateAsync({ ids: idsForFlow, flow: flowTyped });
        } catch (err: unknown) {
          // try to show server-provided per-id failures
          const failed = getFailedFromError(err);
          if (failed && failed.length) {
            presentServerFailedList(
              failed,
              invoices,
              'Enqueue failed for some items',
            );
            // continue to next group
            continue;
          }
          throw err;
        }
      }
      Swal.fire('Enqueued', `${ids.length} item(s) enqueued.`, 'success');
    } catch (err) {
      const failed = getFailedFromError(err);
      if (failed && failed.length) {
        presentServerFailedList(
          failed,
          invoices,
          'Enqueue failed for some items',
        );
        return;
      }
      const e = err as Error | undefined;
      Swal.fire('Error', e?.message || 'Enqueue failed', 'error');
    }
  };

  const handlePrint = () => {
    if (!printRef.current) return Swal.fire('Info', 'Nothing to print', 'info');
    const w = window.open('', '_blank');
    if (!w) return Swal.fire('Error', 'Unable to open print window', 'error');
    w.document.write(
      `<html><head><title>Print</title></head><body>${printRef.current.innerHTML}</body></html>`,
    );
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 300);
  };

  // Filters removed per request: show full invoice list without From/To/Search

  const originalCols = [
    { accessor: 'invoice_number', title: 'Invoice #' },
    { accessor: 'invoice_date', title: 'Date' },
    { accessor: 'customer_name', title: 'Customer' },
    { accessor: 'dpp_total', title: 'DPP' },
    { accessor: 'vat_total', title: 'VAT' },
    {
      accessor: 'actions',
      title: 'Actions',
      render: (row: Invoice) => {
        // Allow Return/Replacement creation regardless of prior adjustments
        return (
          <div className='flex gap-2 items-center'>
            <button
              className='btn btn-outline-secondary'
              onClick={() => openReturn(row)}
              title='Create return'
            >
              Return
            </button>
            <button
              className='btn btn-outline-secondary'
              onClick={() => openReplacement(row)}
              title='Create replacement'
            >
              Replacement
            </button>
          </div>
        );
      },
    },
  ];

  type DraftRow = AdjustmentDraft;

  const draftCols = [
    {
      accessor: 'select',
      title: '',
      render: (row: DraftRow) => (
        <input
          type='checkbox'
          checked={selectedIds.has(row.id)}
          onChange={() => toggleSelect(row.id)}
        />
      ),
      width: 36,
    },
    {
      accessor: 'id',
      title: 'ID',
      render: (row: DraftRow) => (
        <span
          className='font-mono text-xs'
          style={{ minWidth: 120, display: 'inline-block' }}
        >
          {row.id}
        </span>
      ),
    },
    {
      accessor: 'type',
      title: 'Type',
      render: (row: DraftRow) => (
        <div style={{ minWidth: 120 }}>
          <span
            className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${
              row.type === 'RETURN'
                ? 'bg-amber-100 text-amber-800'
                : 'bg-blue-100 text-blue-800'
            }`}
          >
            {row.type}
          </span>
          <div className='text-[11px] text-slate-500 mt-0.5'>
            {row.created_at}
          </div>
        </div>
      ),
    },
    {
      accessor: 'ref',
      title: 'Ref Invoice',
      render: (row: DraftRow) => (
        <div style={{ minWidth: 180 }}>
          <div>{row.original?.invoice_number || row.original_id}</div>
          <div className='text-[11px] text-slate-500'>
            {row.original?.customer_name} • {row.original?.invoice_date}
          </div>
        </div>
      ),
    },
    {
      accessor: 'reason',
      title: 'Reason',
      render: (row: DraftRow) => (
        <div style={{ minWidth: 220 }}>
          <div className='line-clamp-2'>{row.reason}</div>
          {row.type === 'RETURN' && (
            <div className='text-[11px] text-slate-500 mt-0.5'>
              Doc Date: {row.doc_date}
            </div>
          )}
          {row.type === 'REPLACEMENT' && (
            <div className='text-[11px] text-slate-500 mt-0.5'>
              New Date: {row.new_invoice_date} • New Cust:{' '}
              {row.new_customer_name}
            </div>
          )}
        </div>
      ),
    },
    {
      accessor: 'dpp',
      title: 'DPP / New',
      render: (row: DraftRow) => (
        <span
          style={{ minWidth: 110, display: 'inline-block' }}
          className='text-right block'
        >
          Rp{' '}
          {fmt(
            row.type === 'RETURN'
              ? (row.return_dpp ?? 0)
              : (row.new_dpp_total ?? row.original?.dpp_total ?? 0),
          )}
        </span>
      ),
    },
    {
      accessor: 'vat',
      title: 'VAT / New',
      render: (row: DraftRow) => (
        <span
          style={{ minWidth: 110, display: 'inline-block' }}
          className='text-right block'
        >
          Rp{' '}
          {fmt(
            row.type === 'RETURN'
              ? (row.return_vat ?? 0)
              : (row.new_vat_total ?? row.original?.vat_total ?? 0),
          )}
        </span>
      ),
    },
    {
      accessor: 'grand',
      title: 'Grand / New',
      render: (row: DraftRow) => (
        <span
          style={{ minWidth: 120, display: 'inline-block' }}
          className='text-right block'
        >
          {row.type === 'RETURN' ? (
            <span className='text-slate-400'>—</span>
          ) : (
            <>Rp {fmt(row.new_grand_total ?? row.original?.grand_total ?? 0)}</>
          )}
        </span>
      ),
    },
    {
      accessor: 'xml',
      title: 'XML',
      render: (row: DraftRow) => {
        if (row.xml_status === 'GENERATED')
          return (
            <span className='inline-block rounded px-2 py-0.5 text-[11px] font-semibold bg-green-100 text-green-800'>
              GENERATED
            </span>
          );
        if (row.xml_status === 'VALID')
          return (
            <span className='inline-block rounded px-2 py-0.5 text-[11px] font-semibold bg-blue-100 text-blue-800'>
              VALID
            </span>
          );
        if (row.xml_status === 'ERROR')
          return (
            <div className='space-y-1'>
              <span className='inline-block rounded px-2 py-0.5 text-[11px] font-semibold bg-red-100 text-red-800'>
                ERROR
              </span>
              <div className='text-[11px] text-red-600'>
                {(row.xml_errors || []).slice(0, 2).map((e, i) => (
                  <div key={i}>• {e}</div>
                ))}
                {(row.xml_errors || []).length > 2 && (
                  <div>+{(row.xml_errors || []).length - 2} more</div>
                )}
              </div>
            </div>
          );
        return (
          <span className='inline-block rounded px-2 py-0.5 text-[11px] font-semibold bg-slate-100 text-slate-700'>
            NOT_GENERATED
          </span>
        );
      },
    },
    {
      accessor: 'actions',
      title: 'Actions',
      render: (row: DraftRow) => (
        <div className='flex items-center gap-1'>
          <IconBtn
            title='Preview XML'
            onClick={() => setPreviewXmlContent(buildXml([row]))}
            className='!p-1.5'
          >
            <LucideEye className='h-4.5 w-4.5 text-blue-600' />
          </IconBtn>
          <IconBtn
            title='Validate'
            onClick={() => validateDrafts([row])}
            className='!p-1.5'
          >
            <Check className='h-4.5 w-4.5 text-emerald-600' />
          </IconBtn>
          {row.xml_status !== 'GENERATED' && (
            <IconBtn
              title='Enqueue'
              onClick={() =>
                setConfirmState({
                  open: true,
                  action: 'enqueue-one',
                  targets: null,
                  row,
                })
              }
              className='!p-1.5'
              disabled={currentEnqueueingId === row.id}
            >
              {currentEnqueueingId === row.id ? (
                <svg
                  className='animate-spin h-4.5 w-4.5 text-slate-700'
                  viewBox='0 0 24 24'
                >
                  <circle
                    className='opacity-25'
                    cx='12'
                    cy='12'
                    r='10'
                    stroke='currentColor'
                    strokeWidth='4'
                    fill='none'
                  ></circle>
                  <path
                    className='opacity-75'
                    fill='currentColor'
                    d='M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z'
                  ></path>
                </svg>
              ) : (
                <UploadCloud className='h-4.5 w-4.5 text-slate-700' />
              )}
            </IconBtn>
          )}
          {row.xml_status !== 'GENERATED' && (
            <IconBtn
              title='Generate XML'
              onClick={() => generateOne(row)}
              className='!p-1.5'
            >
              <FileText className='h-4.5 w-4.5 text-blue-600' />
            </IconBtn>
          )}
          {row.xml_status === 'GENERATED' && (
            <IconBtn
              title='Clear generated XML'
              onClick={() => ungenerateOne(row)}
              className='!p-1.5'
            >
              <FileMinus className='h-4.5 w-4.5 text-rose-600' />
            </IconBtn>
          )}
          <IconBtn
            title='Remove'
            onClick={() =>
              setConfirmState({
                open: true,
                action: 'remove',
                targets: [row],
                row,
              })
            }
            className='!p-1.5'
          >
            <Trash2 className='h-4.5 w-4.5 text-rose-600' />
          </IconBtn>
        </div>
      ),
    },
  ];

  const TopActions = (
    <div className='flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mt-2'>
      <div className='flex items-center gap-2'>
        <button
          className='btn btn-primary inline-flex items-center justify-center'
          onClick={() => bulkGenerateSelected(selectedDrafts)}
          title='Generate XML'
        >
          <FileText className='h-4 w-4' />
        </button>
        <button
          className='btn btn-outline-secondary inline-flex items-center justify-center'
          onClick={() => bulkUngenerateSelected(selectedDrafts)}
          title='Clear XML'
        >
          <FileMinus className='h-4 w-4' />
        </button>
        <button
          className='btn btn-outline-secondary inline-flex items-center justify-center'
          onClick={() =>
            setConfirmState({
              open: true,
              action: 'export',
              targets: selectedDrafts,
              row: null,
            })
          }
          title='Export XML'
        >
          <DownloadCloud className='h-4 w-4 text-rose-600' />
        </button>
        <button
          className='btn btn-outline-secondary inline-flex items-center justify-center'
          onClick={() =>
            setConfirmState({
              open: true,
              action: 'enqueue-batch',
              targets: selectedDrafts,
              row: null,
            })
          }
          disabled={
            !selectedDrafts.length ||
            selectedDrafts.some(s => s.xml_status === 'GENERATED') ||
            selectedDrafts.some(
              s => s.id.startsWith('ret-') || s.id.startsWith('rep-'),
            )
          }
          title={
            !selectedDrafts.length
              ? 'Select drafts to enqueue'
              : selectedDrafts.some(s => s.xml_status === 'GENERATED')
                ? 'Some selected drafts already generated - ungenerate first'
                : selectedDrafts.some(
                      s => s.id.startsWith('ret-') || s.id.startsWith('rep-'),
                    )
                  ? 'Some selected drafts are not saved. Save them before enqueue.'
                  : 'Enqueue selected'
          }
        >
          <UploadCloud className='h-4 w-4' />
        </button>
        <button
          className='btn btn-outline-secondary inline-flex items-center justify-center'
          onClick={() =>
            setConfirmState({
              open: true,
              action: 'validate',
              targets: selectedDrafts,
              row: null,
            })
          }
          title='Validate'
        >
          <Check className='h-4 w-4 text-emerald-600' />
        </button>
        <button
          className='btn btn-outline-secondary inline-flex items-center justify-center'
          onClick={() => openPreviewXml(selectedDrafts)}
          title='Preview XML'
        >
          <LucideEye className='h-4 w-4 text-blue-600' />
        </button>
      </div>
      <div className='flex items-center gap-2'>
        <button
          className='btn btn-outline-secondary inline-flex items-center justify-center'
          onClick={downloadErrorsCsv}
          title='Download errors'
        >
          <DownloadCloud className='h-4 w-4 text-rose-600' />
        </button>
        <button
          className='btn btn-outline-danger inline-flex items-center justify-center'
          onClick={() =>
            setConfirmState({
              open: true,
              action: 'remove',
              targets: selectedDrafts,
              row: null,
            })
          }
          title='Remove selected'
        >
          <Trash2 className='h-4 w-4 text-rose-600' />
        </button>
        <button
          className='btn btn-outline-secondary'
          onClick={handlePrint}
          title='Print'
        >
          <LucidePrinter className='h-4 w-4' />
        </button>
      </div>
    </div>
  );

  return (
    <div className='space-y-6'>
      <div className='space-y-2 mt-2'>
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3'>
          <div>
            <h1 className='text-2xl font-extrabold tracking-tight'>
              Returns & Replacement
            </h1>
            <div className='text-sm text-slate-500 mt-1 max-w-2xl'>
              Create Retur (credit notes) or Faktur Pengganti from approved
              invoices. Validate drafts and export e-Faktur XML.
            </div>
          </div>
        </div>
      </div>

      {/* filters removed - full list shown */}

      <div className='rounded-lg'>
        <div className='overflow-x-auto'>
          <RenderDataTableTaxation<Invoice>
            title='Original Invoices'
            data={invoices}
            columns={originalCols}
            isLoading={invoicesLoading}
            toolbarButtons={[
              { key: 'create', show: false },
              { key: 'print', show: false },
            ]}
            sectionOrder={['columns', 'search']}
          />
        </div>
      </div>

      {TopActions}

      <div ref={printRef} className='rounded-lg'>
        <div className='mt-3 mb-2 text-sm text-slate-500'>
          Drafts are stored temporarily in the UI. Select one or more drafts to
          validate, preview, or generate XML.
        </div>
        <div className='overflow-x-auto'>
          {drafts.length === 0 ? (
            <div className='p-6 text-center text-slate-500'>
              <div className='mb-2'>No drafts yet</div>
              <div className='text-xs'>
                Use Return or Replacement on an invoice to create drafts.
              </div>
            </div>
          ) : (
            <RenderDataTableTaxation<AdjustmentDraft>
              title='Draft Adjustments'
              data={drafts}
              columns={draftCols}
              isLoading={false}
              toolbarButtons={[
                { key: 'create', show: false },
                { key: 'print', show: false },
              ]}
              sectionOrder={['columns', 'search']}
            />
          )}
        </div>
      </div>

      <Transition appear show={retModal.open} as={Fragment}>
        <Dialog
          open={retModal.open}
          onClose={() => setRetModal(s => ({ ...s, open: false }))}
          as='div'
        >
          <div className='fixed inset-0 z-[998] bg-[black]/60 overflow-y-auto'>
            <div className='flex min-h-screen items-start justify-center px-4'>
              <Dialog.Panel className='panel my-8 w-full max-w-xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
                <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                  <h5 className='text-lg font-bold'>Create Return</h5>
                  <button
                    onClick={() => setRetModal(s => ({ ...s, open: false }))}
                    className='text-white-dark hover:text-dark'
                  >
                    <LucideX />
                  </button>
                </div>
                <div className='p-5 space-y-4 text-sm'>
                  {retModal.inv && (
                    <>
                      <div className='rounded border p-3 text-xs bg-slate-50'>
                        <div className='font-medium'>
                          {retModal.inv.invoice_number}
                        </div>
                        <div className='text-slate-600'>
                          {retModal.inv.customer_name} •{' '}
                          {retModal.inv.invoice_date} • DPP Rp{' '}
                          {fmt(retModal.inv.dpp_total)} • VAT Rp{' '}
                          {fmt(retModal.inv.vat_total)}
                        </div>
                      </div>
                      {/* show original invoice serial type if available */}
                      <div className='text-xs text-slate-600 mt-2'>
                        {(() => {
                          const s = retModal.inv
                            ? findSerialOnRaw(retModal.inv.id) || ''
                            : '';
                          const t = s
                            ? getInvoiceTypeFromSerial(s)
                            : { code: null, label: 'UNKNOWN' };
                          return (
                            <div>
                              Invoice Type: <strong>{t.label}</strong>
                            </div>
                          );
                        })()}
                      </div>
                      <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                        <div>
                          <label className='text-xs block mb-1'>
                            Return DPP
                          </label>
                          <input
                            className='form-input w-full'
                            type='number'
                            min={0}
                            value={retModal.dpp}
                            onChange={e =>
                              setRetModal(s => ({ ...s, dpp: e.target.value }))
                            }
                            placeholder='e.g. 300000'
                          />
                          <div className='text-[11px] text-slate-500 mt-1'>
                            Return VAT (11%): Rp{' '}
                            {fmt(pct11(Number(retModal.dpp || 0)))}
                          </div>
                        </div>
                        <div>
                          <label className='text-xs block mb-1'>
                            Document Date
                          </label>
                          <input
                            className='form-input w-full'
                            type='date'
                            value={retModal.date}
                            onChange={e =>
                              setRetModal(s => ({ ...s, date: e.target.value }))
                            }
                          />
                        </div>
                        <div className='sm:col-span-2'>
                          <label className='text-xs block mb-1'>Reason</label>
                          <input
                            className='form-input w-full'
                            type='text'
                            value={retModal.reason}
                            onChange={e =>
                              setRetModal(s => ({
                                ...s,
                                reason: e.target.value,
                              }))
                            }
                            placeholder='Alasan retur…'
                          />
                        </div>
                      </div>
                      <div className='flex justify-end gap-2'>
                        <button
                          className='btn btn-outline-secondary'
                          onClick={() =>
                            setRetModal(s => ({ ...s, open: false }))
                          }
                        >
                          Cancel
                        </button>
                        <button
                          className='btn btn-primary'
                          onClick={saveReturn}
                        >
                          Save
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </Dialog.Panel>
            </div>
          </div>
        </Dialog>
      </Transition>

      {/* Confirmation dialog for critical actions */}
      <Transition appear show={confirmState.open} as={Fragment}>
        <Dialog
          open={confirmState.open}
          onClose={() => {
            if (confirmProcessing) return;
            setConfirmState({
              open: false,
              action: undefined,
              targets: null,
              row: null,
            });
          }}
          as='div'
        >
          <div className='fixed inset-0 z-[998] bg-[black]/60 overflow-y-auto'>
            <div className='flex min-h-screen items-start justify-center px-4'>
              <Dialog.Panel className='panel my-8 w-full max-w-lg overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
                <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                  <h5 className='text-lg font-bold'>Confirm action</h5>
                  <button
                    onClick={() => {
                      if (confirmProcessing) return;
                      setConfirmState({
                        open: false,
                        action: undefined,
                        targets: null,
                        row: null,
                      });
                    }}
                    className='text-white-dark hover:text-dark'
                  >
                    <LucideX />
                  </button>
                </div>
                <div className='p-5 text-sm'>
                  <div className='mb-4'>
                    {confirmState.action === 'enqueue-one' && (
                      <div>Are you sure you want to enqueue this draft?</div>
                    )}
                    {confirmState.action === 'enqueue-batch' && (
                      <div>
                        Are you sure you want to enqueue selected drafts?
                      </div>
                    )}
                    {confirmState.action === 'export' && (
                      <div>Export selected draft(s) to XML?</div>
                    )}
                    {confirmState.action === 'validate' && (
                      <div>Validate selected draft(s) on server?</div>
                    )}
                    {confirmState.action === 'remove' && (
                      <div>Remove selected draft(s) from UI?</div>
                    )}
                  </div>
                  <div className='flex justify-end gap-2'>
                    <button
                      className='btn btn-outline-secondary'
                      onClick={() => {
                        if (confirmProcessing) return;
                        setConfirmState({
                          open: false,
                          action: undefined,
                          targets: null,
                          row: null,
                        });
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      className='btn btn-primary inline-flex items-center gap-2'
                      onClick={async () => {
                        if (!confirmState.action) return;
                        setConfirmProcessing(true);
                        try {
                          if (
                            confirmState.action === 'enqueue-one' &&
                            confirmState.row
                          ) {
                            const row = confirmState.row;
                            setCurrentEnqueueingId(row.id);
                            const flow =
                              row.type === 'REPLACEMENT'
                                ? 'replacement'
                                : 'returns';
                            try {
                              await enqueueAdjOneMut.mutateAsync({
                                id: row.id,
                                flow,
                              });
                              Swal.fire(
                                'Enqueued',
                                'Item enqueued.',
                                'success',
                              );
                            } catch (err: unknown) {
                              const failed = getFailedFromError(err);
                              if (failed && failed.length) {
                                presentServerFailedList(
                                  failed,
                                  invoices,
                                  'Enqueue failed',
                                );
                              } else {
                                const e = err as Error | undefined;
                                Swal.fire(
                                  'Error',
                                  e?.message || 'Enqueue failed',
                                  'error',
                                );
                              }
                            }
                            setCurrentEnqueueingId(null);
                          } else if (
                            confirmState.action === 'enqueue-batch' &&
                            confirmState.targets
                          ) {
                            await enqueueSelected(confirmState.targets);
                          } else if (
                            confirmState.action === 'export' &&
                            confirmState.targets
                          ) {
                            await exportSelectedXml(confirmState.targets);
                          } else if (
                            confirmState.action === 'validate' &&
                            confirmState.targets
                          ) {
                            await validateDrafts(confirmState.targets);
                          } else if (
                            confirmState.action === 'remove' &&
                            confirmState.targets
                          ) {
                            // If the target draft appears persisted (UUID-like), call soft-delete on server.
                            const persisted = confirmState.targets.filter(
                              t =>
                                !t.id.startsWith('ret-') &&
                                !t.id.startsWith('rep-'),
                            );
                            const clientOnly = confirmState.targets.filter(
                              t =>
                                t.id.startsWith('ret-') ||
                                t.id.startsWith('rep-'),
                            );
                            if (clientOnly.length) {
                              // remove local-only drafts immediately
                              removeDrafts(clientOnly);
                            }
                            if (persisted.length) {
                              // call soft-delete for each persisted id sequentially
                              for (const p of persisted) {
                                try {
                                  await softDeleteAdjMut.mutateAsync(p.id);
                                } catch (err) {
                                  const e = err as Error | undefined;
                                  // continue to next but report
                                  Swal.fire(
                                    'Error',
                                    e?.message || 'Delete failed',
                                    'error',
                                  );
                                }
                              }
                              // refresh drafts list after server-side deletes
                              try {
                                void queryClient.invalidateQueries({
                                  queryKey: ['listTaxInvoiceAdjustments'],
                                });
                                void queryClient.invalidateQueries({
                                  queryKey: ['taxInvoiceAdjustmentsByOriginal'],
                                });
                              } catch {
                                // ignore refetch errors - we already performed deletes
                              }
                            }
                          }
                        } catch (err) {
                          const e = err as Error | undefined;
                          Swal.fire(
                            'Error',
                            e?.message || 'Action failed',
                            'error',
                          );
                        } finally {
                          setConfirmProcessing(false);
                          setConfirmState({
                            open: false,
                            action: undefined,
                            targets: null,
                            row: null,
                          });
                        }
                      }}
                    >
                      {confirmProcessing ? (
                        <svg
                          className='animate-spin h-4 w-4'
                          viewBox='0 0 24 24'
                        >
                          <circle
                            className='opacity-25'
                            cx='12'
                            cy='12'
                            r='10'
                            stroke='currentColor'
                            strokeWidth='4'
                            fill='none'
                          ></circle>
                          <path
                            className='opacity-75'
                            fill='currentColor'
                            d='M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z'
                          ></path>
                        </svg>
                      ) : (
                        'Confirm'
                      )}
                    </button>
                  </div>
                </div>
              </Dialog.Panel>
            </div>
          </div>
        </Dialog>
      </Transition>

      <Transition appear show={repModal.open} as={Fragment}>
        <Dialog
          open={repModal.open}
          onClose={() => setRepModal(s => ({ ...s, open: false }))}
          as='div'
        >
          <div className='fixed inset-0 z-[998] bg-[black]/60 overflow-y-auto'>
            <div className='flex min-h-screen items-start justify-center px-4'>
              <Dialog.Panel className='panel my-8 w-full max-w-2xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
                <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                  <h5 className='text-lg font-bold'>Create Replacement</h5>
                  <button
                    onClick={() => setRepModal(s => ({ ...s, open: false }))}
                    className='text-white-dark hover:text-dark'
                  >
                    <LucideX />
                  </button>
                </div>
                <div className='p-5 space-y-4 text-sm'>
                  {repModal.inv && (
                    <>
                      <div className='rounded border p-3 text-xs bg-slate-50'>
                        <div className='font-medium'>
                          {repModal.inv.invoice_number}
                        </div>
                        <div className='text-slate-600'>
                          {repModal.inv.customer_name} •{' '}
                          {repModal.inv.invoice_date} • DPP Rp{' '}
                          {fmt(repModal.inv.dpp_total)} • VAT Rp{' '}
                          {fmt(repModal.inv.vat_total)}
                        </div>
                      </div>
                      {/* show original invoice serial type if available */}
                      <div className='text-xs text-slate-600 mt-2'>
                        {(() => {
                          const s = repModal.inv
                            ? findSerialOnRaw(repModal.inv.id) || ''
                            : '';
                          const t = s
                            ? getInvoiceTypeFromSerial(s)
                            : { code: null, label: 'UNKNOWN' };
                          return (
                            <div>
                              Original Invoice Type: <strong>{t.label}</strong>
                            </div>
                          );
                        })()}
                      </div>
                      <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
                        <div>
                          <label className='text-xs block mb-1'>
                            New Invoice Date
                          </label>
                          <input
                            className='form-input w-full'
                            type='date'
                            value={repModal.date}
                            onChange={e =>
                              setRepModal(s => ({ ...s, date: e.target.value }))
                            }
                          />
                        </div>
                        <div>
                          <label className='text-xs block mb-1'>
                            New Serial (optional)
                          </label>
                          <input
                            className='form-input w-full'
                            type='text'
                            value={repModal.serial}
                            onChange={e =>
                              setRepModal(s => ({
                                ...s,
                                serial: e.target.value,
                              }))
                            }
                            placeholder='010.xx-xxxxxxxx'
                          />
                          <div className='text-xs text-slate-500 mt-1'>
                            {(() => {
                              const val = String(repModal.serial || '').trim();
                              if (!val)
                                return (
                                  <span>
                                    New Serial Type: <strong>—</strong>
                                  </span>
                                );
                              const nt = getInvoiceTypeFromSerial(val || '');
                              return (
                                <span>
                                  New Serial Type: <strong>{nt.label}</strong>
                                </span>
                              );
                            })()}
                          </div>
                        </div>
                        <div className='md:col-span-2'>
                          <label className='text-xs block mb-1'>
                            New Customer
                          </label>
                          <input
                            className='form-input w-full'
                            type='text'
                            value={repModal.customer}
                            onChange={e =>
                              setRepModal(s => ({
                                ...s,
                                customer: e.target.value,
                              }))
                            }
                          />
                        </div>
                      </div>
                      <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
                        <div>
                          <label className='text-xs block mb-1'>New DPP</label>
                          <input
                            className='form-input w-full'
                            type='number'
                            min={0}
                            value={repModal.dpp}
                            onChange={e => {
                              const dpp = e.target.value;
                              const vat = String(pct11(Number(dpp || 0)));
                              const grand = String(
                                Number(dpp || 0) + Number(vat || 0),
                              );
                              setRepModal(s => ({ ...s, dpp, vat, grand }));
                            }}
                          />
                        </div>
                        <div>
                          <label className='text-xs block mb-1'>New VAT</label>
                          <input
                            className='form-input w-full'
                            type='number'
                            min={0}
                            value={repModal.vat}
                            onChange={e => {
                              const vat = e.target.value;
                              const grand = String(
                                Number(repModal.dpp || 0) + Number(vat || 0),
                              );
                              setRepModal(s => ({ ...s, vat, grand }));
                            }}
                          />
                        </div>
                        <div>
                          <label className='text-xs block mb-1'>
                            New Grand
                          </label>
                          <input
                            className='form-input w-full'
                            type='number'
                            min={0}
                            value={repModal.grand}
                            onChange={e =>
                              setRepModal(s => ({
                                ...s,
                                grand: e.target.value,
                              }))
                            }
                          />
                          <div className='text-[11px] text-slate-500 mt-1'>
                            Must equal DPP + VAT.
                          </div>
                        </div>
                        <div className='sm:col-span-3'>
                          <label className='text-xs block mb-1'>Reason</label>
                          <input
                            className='form-input w-full'
                            type='text'
                            value={repModal.reason}
                            onChange={e =>
                              setRepModal(s => ({
                                ...s,
                                reason: e.target.value,
                              }))
                            }
                            placeholder='Alasan penggantian…'
                          />
                        </div>
                      </div>
                      <div className='flex justify-end gap-2'>
                        <button
                          className='btn btn-outline-secondary'
                          onClick={() =>
                            setRepModal(s => ({ ...s, open: false }))
                          }
                        >
                          Cancel
                        </button>
                        <button
                          className='btn btn-primary'
                          onClick={saveReplacement}
                        >
                          Save
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </Dialog.Panel>
            </div>
          </div>
        </Dialog>
      </Transition>

      <Transition appear show={!!previewXmlContent} as={Fragment}>
        <Dialog
          open={!!previewXmlContent}
          onClose={() => setPreviewXmlContent(null)}
          as='div'
        >
          <div className='fixed inset-0 z-[998] bg-[black]/60 overflow-y-auto'>
            <div className='flex min-h-screen items-start justify-center px-4'>
              <Dialog.Panel className='panel my-8 w-full max-w-4xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
                <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                  <h5 className='text-lg font-bold'>Preview XML</h5>
                  <button
                    onClick={() => setPreviewXmlContent(null)}
                    className='text-white-dark hover:text-dark'
                  >
                    <LucideX />
                  </button>
                </div>
                <div className='p-5'>
                  <pre className='max-h-[70vh] overflow-auto whitespace-pre-wrap rounded bg-slate-100 p-3 text-xs'>
                    {previewXmlContent}
                  </pre>
                  <div className='mt-4 flex justify-end gap-2'>
                    <button
                      className='btn btn-outline-secondary'
                      onClick={() => {
                        if (!previewXmlContent) return;
                        navigator.clipboard.writeText(previewXmlContent);
                        Swal.fire(
                          'Copied',
                          'XML copied to clipboard.',
                          'success',
                        );
                      }}
                    >
                      Copy
                    </button>
                    <button
                      className='btn btn-primary'
                      onClick={() => {
                        if (!previewXmlContent) return;
                        downloadText(
                          `returns_replacement_preview_${today().replace(
                            /-/g,
                            '',
                          )}.xml`,
                          previewXmlContent,
                          'application/xml;charset=utf-8;',
                        );
                      }}
                    >
                      Download
                    </button>
                  </div>
                </div>
              </Dialog.Panel>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
};

export default ComponentReturnsReplacement;
