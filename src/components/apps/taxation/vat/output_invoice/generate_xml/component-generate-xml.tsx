/**
 * Generate XML — e-Faktur Export
 *
 * Single-file React component used to preview and export e-Faktur XML for
 * selected output invoices. The implementation intentionally keeps all
 * helpers and normalization logic in this file to make the preview
 * generation behaviour explicit and easy to audit.
 *
 * Notes:
 * - This component consumes normalized data from the backend via
 *   `useGetAllOutputInvoice` and derives XML preview content from
 *   that normalized shape. Keep changes minimal and preserve mapping
 *   semantics so exported XML matches what the backend expects.
 */
'use client';
import { Dialog, Menu, Transition } from '@headlessui/react';
import {
  Check,
  DownloadCloud,
  Eye as LucideEye,
  FileText,
  Printer as LucidePrinter,
  X as LucideX,
} from 'lucide-react';
import React, { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { HiOutlineDotsVertical } from 'react-icons/hi';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { OutputTaxInvoiceEntity } from '@/hooks/taxation/vat/output_invoice/draft/types';
import useClearGeneratedOutputInvoice from '@/hooks/taxation/vat/output_invoice/draft/useClearGeneratedOutputInvoice';
import useDownloadErrorsOutputInvoice from '@/hooks/taxation/vat/output_invoice/draft/useDownloadErrorsOutputInvoice';
import useExportXmlOutputInvoice from '@/hooks/taxation/vat/output_invoice/draft/useExportXmlOutputInvoice';
import { useGetAllOutputInvoice } from '@/hooks/taxation/vat/output_invoice/draft/useGetAllOutputInvoice';
import usePreviewCombinedXmlOutputInvoice from '@/hooks/taxation/vat/output_invoice/draft/usePreviewCombinedXmlOutputInvoice';
import usePreviewXmlOutputInvoice from '@/hooks/taxation/vat/output_invoice/draft/usePreviewXmlOutputInvoice';
import useValidateOutputInvoice from '@/hooks/taxation/vat/output_invoice/draft/useValidateOutputInvoice';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

/**
 * Helpers
 *
 * Keep basic utilities local and well-documented so the file is self-
 * contained. These helpers are intentionally small and synchronous.
 */

/** Return today's date in YYYY-MM-DD format. */
const today = (): string => new Date().toISOString().slice(0, 10);

/** Format number for UI display using Indonesian locale. */
const fmtNum = (n: number): string => new Intl.NumberFormat('id-ID').format(n);

/**
 * Escape text for safe HTML insertion (used in print helper output).
 * This performs minimal escaping and is NOT intended to be a full
 * HTML sanitizer — it simply prevents accidental tag injection.
 */
const escapeHtml = (s: string | number | null | undefined): string =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/**
 * Escape minimal XML entities for constructed XML output.
 * Keeps output readable and safe for downstream XML consumers.
 */
const escapeXml = (s: string | number | null | undefined): string =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

// ===== Types untuk table Generate XML
type InvoiceStatus = 'DRAFT' | 'APPROVED' | 'POSTED' | 'CANCELLED';
type XmlStatus = 'NOT_GENERATED' | 'VALID' | 'ERROR' | 'GENERATED';

interface OutputInvoiceRow {
  id: string;
  invoice_number: string;
  invoice_date: string;
  customer_name: string;
  dpp_total: number;
  vat_total: number;
  grand_total: number;
  serial_number?: string | null;
  status_id: InvoiceStatus;
  xml_status: XmlStatus;
  xml_errors: string[];
  generated_at?: string | null;
}

// ===== Utils

const formatNumber = (v: number | string | undefined | null) => {
  const n = Number(v ?? 0) || 0;
  // coretax expects decimal with dot and two fractional digits, no thousand separators
  return n.toFixed(2);
};

const buildXml = (rows: OutputInvoiceRow[]) => {
  // Use normalized row fields (created in useEffect) as the single source
  // of truth for preview. This ensures the preview matches what the UI
  // displays and the mapping logic that already parsed backend response.
  const body = rows
    .map(r => {
      const invoiceDate = String(r.invoice_date || '').slice(0, 10);
      const rec = r as unknown as Record<string, unknown>;

      const customerName = String(rec['customer_name'] ?? '');
      const customerNpwp = String(rec['customer_npwp'] ?? '');
      const customerAddress = String(rec['customer_address'] ?? '');
      const items = Array.isArray(rec['items'])
        ? (rec['items'] as Array<Record<string, unknown>>)
        : [];

      const itemsXml = items
        .map(it => {
          const itRec = it as Record<string, unknown>;
          const desc = String(
            (itRec['description'] as string | undefined) ||
              (itRec['item_description'] as string | undefined) ||
              '',
          );
          const qty =
            Number(
              (itRec['quantity'] as unknown) ?? (itRec['qty'] as unknown) ?? 0,
            ) || 0;
          const unit =
            Number(
              (itRec['price_per_item'] as unknown) ??
                (itRec['unit_price'] as unknown) ??
                0,
            ) || 0;
          const total =
            Number(
              (itRec['total_price'] as unknown) ?? (itRec['total'] as unknown),
            ) ||
            qty * unit ||
            0;
          return `      <Item>\n        <Description>${escapeXml(
            desc,
          )}</Description>\n        <Quantity>${formatNumber(
            qty,
          )}</Quantity>\n        <UnitPrice>${formatNumber(
            unit,
          )}</UnitPrice>\n        <TotalPrice>${formatNumber(
            total,
          )}</TotalPrice>\n      </Item>`;
        })
        .join('\n');

      const simpleCustomerText = String((rec['notes'] as string) ?? '');
      const generatedAtTag = (r.generated_at && String(r.generated_at)) || '';
      const xmlStatusTag = (r.xml_status && String(r.xml_status)) || '';
      const xmlErrorsTag = Array.isArray(r.xml_errors)
        ? (r.xml_errors as string[]).map(e => escapeXml(e)).join('; ')
        : '';

      let customerBlock = '';
      if (customerName) {
        customerBlock = `    <Customer>\n      <Name>${escapeXml(
          customerName,
        )}</Name>\n      <NPWP>${escapeXml(
          customerNpwp,
        )}</NPWP>\n      <Address>${escapeXml(
          customerAddress,
        )}</Address>\n    </Customer>\n`;
      } else {
        customerBlock = `    <Customer>${escapeXml(
          simpleCustomerText,
        )}</Customer>\n`;
      }

      const sourceEntityType = String(
        (rec['source_entity_type'] as string) ?? '',
      );
      const sourceEntityId = String((rec['source_entity_id'] as string) ?? '');

      return `  <Invoice>\n    <InvoiceNumber>${escapeXml(
        r.invoice_number,
      )}</InvoiceNumber>\n    <InvoiceDate>${escapeXml(
        invoiceDate,
      )}</InvoiceDate>\n${customerBlock}    <Serial>${escapeXml(
        r.serial_number || '',
      )}</Serial>\n${
        itemsXml ? `    <Items>\n${itemsXml}\n    </Items>\n` : ''
      }    <DPP>${formatNumber(r.dpp_total)}</DPP>\n    <VAT>${formatNumber(
        r.vat_total,
      )}</VAT>\n    <GrandTotal>${formatNumber(
        r.grand_total,
      )}</GrandTotal>\n    <SourceEntityType>${escapeXml(
        sourceEntityType,
      )}</SourceEntityType>\n    <SourceEntityId>${escapeXml(
        sourceEntityId,
      )}</SourceEntityId>\n${
        generatedAtTag
          ? `<GeneratedAt>${escapeXml(generatedAtTag)}</GeneratedAt>\n`
          : ''
      }${
        xmlStatusTag
          ? `<XmlStatus>${escapeXml(xmlStatusTag)}</XmlStatus>\n`
          : ''
      }${
        xmlErrorsTag
          ? `<XmlErrors>${escapeXml(xmlErrorsTag)}</XmlErrors>\n`
          : ''
      }  </Invoice>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<eFakturExport>\n${body}\n</eFakturExport>\n`;
};

// ===== Small helper utilities (keep in-file for single-file constraint)
const getFilenameFromResponse = (resp: unknown, prefix = 'efaktur_export') => {
  try {
    const headers = (resp as { headers?: Record<string, string> | undefined })
      ?.headers;
    const cd =
      headers?.['content-disposition'] || headers?.['Content-Disposition'];
    if (cd) {
      const m =
        /filename\*=UTF-8''([^;\n\r]+)/i.exec(cd) ||
        /filename="?([^";]+)"?/i.exec(cd);
      if (m && m[1]) return decodeURIComponent(String(m[1]).replace(/"/g, ''));
    }
  } catch {
    /* ignore */
  }
  const suffix = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  return `${prefix}_${suffix}.xml`;
};

const blobToText = async (blob: unknown) => {
  try {
    // Blob-like objects (xhr/fetch) usually expose text(); otherwise coerce
    // to string safely.
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    if (blob && typeof blob.text === 'function') return await blob.text();
    return String(blob ?? '');
  } catch {
    return String(blob ?? '');
  }
};

const isValidServerXml = (xml: string) => {
  if (!xml || !xml.trim()) return false;
  // Heuristic: server xml should include either <Items> or a populated
  // <Customer><Name> or a non-empty <InvoiceDate> or GeneratedAt
  if (/<Items>/i.test(xml)) return true;
  if (/<Customer>\s*<Name>/i.test(xml)) return true;
  if (/<InvoiceDate>\s*[^<\s]/i.test(xml)) return true;
  if (/<GeneratedAt>/i.test(xml)) return true;
  return false;
};

const downloadStringAsFile = (content: string, filename: string) => {
  const b = new Blob([content], { type: 'application/xml;charset=utf-8;' });
  const url = URL.createObjectURL(b);
  const a = document.createElement('a');
  a.href = url;
  a.setAttribute('download', filename);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 300);
};

const persistQueueItem = (filename: string, xml: string, count: number) => {
  try {
    const qItem = {
      id: `Q-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      file_name: filename,
      status: 'READY' as const,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      invoice_count: count,
      error_summary: [] as string[],
      notes: 'Generated combined XML',
      preview_payload: xml,
    };

    // Persist to localStorage as a simple, non-blocking queue fallback.
    try {
      const key = 'efaktur_export_queue';
      const raw = localStorage.getItem(key);
      const arr = raw && raw.length ? (JSON.parse(raw) as unknown[]) : [];
      const newArr = [qItem as unknown, ...arr];
      // keep last 50 items to avoid unbounded growth
      const truncated = newArr.slice(0, 50);
      localStorage.setItem(key, JSON.stringify(truncated));
      // notify other parts of the UI that the queue changed
      try {
        window.dispatchEvent(
          new CustomEvent('efakturExportQueueUpdated', { detail: qItem }),
        );
      } catch {
        // ignore event dispatch failures
      }
    } catch {
      // ignore storage failures
    }
  } catch {
    /* ignore queue persistence failures */
  }
};

const tryRefetch = async (refetchList?: (() => Promise<unknown>) | unknown) => {
  try {
    // react-query refetch may be undefined in some contexts; guard safely
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    await refetchList?.();
  } catch {
    /* ignore */
  }
};

// ===== Small UI helpers
const IconBtn: React.FC<
  React.PropsWithChildren<{
    onClick?: () => void;
    title: string;
    disabled?: boolean;
    className?: string;
  }>
> = ({ children, onClick, title, disabled, className }) => (
  <button
    type='button'
    onClick={onClick}
    disabled={disabled}
    title={title}
    aria-label={title}
    className={`btn btn-outline-secondary btn-sm p-2 rounded-full ${
      className ?? ''
    }`}
  >
    {children}
  </button>
);

// ===== Component
const ComponentGenerateXml: React.FC = () => {
  const { t } = getTranslation();

  const exportXmlMutation = useExportXmlOutputInvoice();
  const validateMutation = useValidateOutputInvoice();
  const previewOneMutation = usePreviewXmlOutputInvoice();
  const previewCombinedMutation = usePreviewCombinedXmlOutputInvoice();
  const downloadErrorsMutation = useDownloadErrorsOutputInvoice();
  const clearGeneratedMutation = useClearGeneratedOutputInvoice();

  // Filters (no taxpayer/branch filter in current model)

  // Data state
  // NOTE: we initialize rows from the backend list of output invoices. The
  // backend entity shape doesn't 1:1 match XmlCandidateInvoice, so we
  // normalize/derive fields below. If some fields (invoice_date, totals,
  // customer) are located in a nested relation (e.g. relatedSalesInvoice.data),
  // we attempt to read them safely. These are reasonable defaults; please
  // adjust field mappings if your backend returns different property names.

  const {
    data: apiData,
    isLoading: apiLoading,
    refetch: refetchList,
  } = useGetAllOutputInvoice();

  // react-query mutation status will be derived after local progress state
  // so that local state can be used as a fallback when hooks don't expose
  // isLoading.

  const [rows, setRows] = useState<OutputInvoiceRow[]>([]);

  useEffect(() => {
    if (!apiData || !Array.isArray(apiData)) return;

    type SalesLike = Partial<{
      invoice_date?: string;
      sub_total?: number | string;
      dpp?: number | string;
      subtotal?: number | string;
      tax?: number | string;
      total?: number | string;
      grand?: number | string;
      invoice_number?: string;
      customer_name?: string;
      customer?: { name?: string };
      salesOrder?: {
        customer?: { name?: string };
        tax?: number | string;
        total?: number | string;
        salesOrderDetails?: Array<Record<string, unknown>>;
      };
    }>;

    const normalized: OutputInvoiceRow[] = (
      apiData as OutputTaxInvoiceEntity[]
    ).map((r: OutputTaxInvoiceEntity, idx: number) => {
      // use a loose record for API-only fields to avoid strict DTO mismatches
      const apiRow = r as unknown as Record<string, unknown>;
      // Cast via `unknown` first because backend `Data` types do not
      // structurally match our local `SalesLike`. This avoids TS2352
      // complaints when narrowing from API payloads.
      const related =
        (r.relatedSalesInvoice?.data as unknown as SalesLike) ||
        (r.relatedSalesDownPaymentInvoice?.data as unknown as SalesLike) ||
        undefined;

      const invoiceDateRaw = related?.invoice_date || r.created_date || today();
      const invoiceDate = String(invoiceDateRaw).slice(0, 10);

      const dpp =
        Number(related?.sub_total ?? related?.subtotal ?? related?.dpp ?? 0) ||
        0;
      const vat = Number(related?.tax ?? related?.salesOrder?.tax ?? 0) || 0;
      const grand =
        Number(related?.total ?? related?.salesOrder?.total ?? dpp + vat) || 0;

      // Prefer authoritative xml fields from the backend entity when present
      const xmlStatus =
        (((r as unknown as { xml_status?: string }).xml_status as
          | XmlStatus
          | undefined) ??
          (apiRow['xml_status'] as XmlStatus | undefined)) ||
        (r.upload_status === 'GENERATED' ? 'GENERATED' : 'NOT_GENERATED');

      const xmlErrorsRaw =
        (r as unknown as { xml_errors?: unknown }).xml_errors ??
        apiRow['xml_errors'];
      const xmlErrors = Array.isArray(xmlErrorsRaw)
        ? (xmlErrorsRaw as string[])
        : xmlErrorsRaw
          ? [String(xmlErrorsRaw)]
          : [];

      // Use only backend-provided xml_generated_at when available. If not
      // present, leave null so UI shows '-'. Do NOT fall back to updated_date.
      const generatedAt =
        (r as unknown as { xml_generated_at?: string }).xml_generated_at ??
        (apiRow['xml_generated_at'] as string | undefined) ??
        null;

      const base = {
        id: r.id || r.invoice_number || `REMOTE-${idx}`,
        invoice_number:
          r.invoice_number || (related && related.invoice_number) || '',
        invoice_date: invoiceDate,
        customer_name:
          related?.customer_name ||
          related?.customer?.name ||
          related?.salesOrder?.customer?.name ||
          r.notes ||
          '',
        dpp_total: dpp,
        vat_total: vat,
        grand_total: grand,
        serial_number: r.serial_number ?? null,
        status_id:
          (r.upload_status as InvoiceStatus) ||
          (r.is_deleted ? 'DRAFT' : 'APPROVED'),
        // prefer authoritative xml fields from API if present
        xml_status: xmlStatus,
        xml_errors: xmlErrors,
        generated_at: generatedAt,
      } as OutputInvoiceRow;

      // attach non-core normalization metadata as dynamic fields so buildXml
      // can include them in exports (customer NPWP/address, items, source)
      // salesOrder and customer can come from different shapes; coerce to
      // a record with string keys before indexing to avoid "index
      // signature" errors when backend types are stricter.
      const salesOrderRec = (
        related as unknown as Record<string, unknown> | undefined
      )?.salesOrder as
        | (Record<string, unknown> & { customer?: Record<string, unknown> })
        | undefined;
      const cust =
        (salesOrderRec?.customer as Record<string, unknown> | undefined) ||
        ((related as unknown as Record<string, unknown> | undefined)
          ?.customer as Record<string, unknown> | undefined) ||
        null;
      const customer_npwp =
        (cust && String((cust as Record<string, unknown>)['npwp'] ?? '')) || '';
      const customer_address =
        (cust && String((cust as Record<string, unknown>)['address'] ?? '')) ||
        '';

      const rawDetails =
        (salesOrderRec as Record<string, unknown> | undefined)?.[
          'salesOrderDetails'
        ] ??
        ((related as unknown as Record<string, unknown> | undefined)
          ? (related as unknown as Record<string, unknown>)['salesOrderDetails']
          : undefined);
      const items = Array.isArray(rawDetails)
        ? (rawDetails as Array<Record<string, unknown>>).map(d => ({
            description: String(
              (d as Record<string, unknown>)['description'] ?? '',
            ),
            quantity: Number(
              (d as Record<string, unknown>)['quantity'] ??
                (d as Record<string, unknown>)['qty'] ??
                0,
            ),
            price_per_item: Number(
              (d as Record<string, unknown>)['price_per_item'] ??
                (d as Record<string, unknown>)['unit_price'] ??
                0,
            ),
            total_price: Number(
              (d as Record<string, unknown>)['total_price'] ??
                (d as Record<string, unknown>)['total'] ??
                0,
            ),
          }))
        : [];

      const source_entity_type =
        ((r as unknown as Record<string, unknown>)['source_entity_type'] as
          | string
          | undefined) ||
        (apiRow['source_entity_type'] as string | undefined) ||
        '';
      const source_entity_id =
        ((r as unknown as Record<string, unknown>)['source_entity_id'] as
          | string
          | undefined) ||
        (apiRow['source_entity_id'] as string | undefined) ||
        '';

      // Write dynamic fields by first treating `base` as unknown; this
      // avoids TS2352 when adding arbitrary keys to a strongly-typed
      // interface variable.
      (base as unknown as Record<string, unknown>)['customer_npwp'] =
        customer_npwp;
      (base as unknown as Record<string, unknown>)['customer_address'] =
        customer_address;
      (base as unknown as Record<string, unknown>)['items'] = items;
      (base as unknown as Record<string, unknown>)['source_entity_type'] =
        source_entity_type;
      (base as unknown as Record<string, unknown>)['source_entity_id'] =
        source_entity_id;

      return base;
    });

    setRows(normalized);
  }, [apiData]);

  // Selection state
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  // Preview modal
  const [previewXml, setPreviewXml] = useState<string | null>(null);

  // (removed unused showActionsSheet state)

  // Progress state
  const [isValidating, setIsValidating] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);

  // react-query mutation status: prefer isLoading, but fall back to local
  // state for compatibility with different hook implementations.
  const exportMut = exportXmlMutation as unknown as {
    isLoading?: boolean;
    status?: string;
  };
  const isExporting = Boolean(
    exportMut.isLoading ?? exportXmlMutation.status === 'pending',
  );
  const validateMut = validateMutation as unknown as { isLoading?: boolean };
  const isValidatingMut = Boolean(validateMut.isLoading ?? isValidating);
  const previewCombinedMut = previewCombinedMutation as unknown as {
    isLoading?: boolean;
  };
  const isPreviewingCombined = Boolean(previewCombinedMut.isLoading ?? false);

  // ==== Derived rows (filtered)
  const filtered = useMemo(() => {
    // Tax period removed from model; show all rows
    return rows;
  }, [rows]);

  // eligible list removed — selection is handled manually via checkboxes

  // ==== Selection helpers
  const toggleOne = (id: string) =>
    setSelected(prev => ({ ...prev, [id]: !prev[id] }));
  const isChecked = (id: string) => !!selected[id];
  const clearSelection = () => setSelected({});
  // selectEligible removed (no longer used in UI)
  const selectedRows = useMemo(
    () => filtered.filter(r => !!selected[r.id]),
    [filtered, selected],
  );

  // ==== Validation
  // validateRows now returns a Map of id -> errors[] so callers can act on
  // the validation result immediately (avoids stale-closure issues).
  const validateRows = async (target: OutputInvoiceRow[]) => {
    // Only validate rows that actually need validation on the server:
    // those with xml_status 'NOT_GENERATED' or 'ERROR'. For skipped rows we
    // still return an entry in the result Map with an empty array so callers
    // can treat them as "no errors".
    setIsValidating(true);
    const needValidate = target.filter(
      r => r.xml_status === 'NOT_GENERATED' || r.xml_status === 'ERROR',
    );
    const resultMap = new Map<string, string[]>();
    // Initialize map entries for all target ids as empty (treated as valid)
    for (const r of target) resultMap.set(r.id, []);

    if (needValidate.length === 0) {
      // Nothing to call server for; still attempt a best-effort refetch
      try {
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        await refetchList?.();
      } catch {
        /* ignore */
      }
      setIsValidating(false);
      return resultMap;
    }

    try {
      const resp = await validateMutation.mutateAsync({
        invoiceIds: needValidate.map(r => r.id),
      });
      const data = resp?.data || resp;
      // Merge results into rows (optimistic) but then refetch authoritative data
      const updated = rows.map(r => ({ ...r }));

      if (Array.isArray(data)) {
        for (const it of data) {
          const errs = it.errors || [];
          resultMap.set(it.id, errs);
          const idx = updated.findIndex(x => x.id === it.id);
          if (idx >= 0) {
            updated[idx].xml_errors = errs;
            updated[idx].xml_status = errs.length ? 'ERROR' : 'VALID';
          }
        }
      }

      setRows(updated);

      // Try to refresh authoritative rows from server so xml_generated_at and
      // any stored xml_errors are shown. This may fail (network), but it's
      // best-effort and keeps UI consistent.
      try {
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        await refetchList?.();
      } catch {
        /* ignore */
      }

      return resultMap;
    } catch {
      // fallback to client-side quick validation if server fails
      const updated = rows.map(r => ({ ...r }));
      for (const r of needValidate) {
        const errs: string[] = [];
        if (!(r.status_id === 'APPROVED' || r.status_id === 'POSTED'))
          errs.push('Status must be APPROVED/POSTED');
        if (!r.serial_number) errs.push('Serial number is required');
        if (r.dpp_total <= 0) errs.push('DPP must be > 0');
        if (r.vat_total < 0) errs.push('VAT must be >= 0');
        if (r.dpp_total + r.vat_total !== r.grand_total)
          errs.push('GrandTotal must equal DPP + VAT');
        const idx = updated.findIndex(x => x.id === r.id);
        if (idx >= 0) {
          updated[idx].xml_errors = errs;
          updated[idx].xml_status = errs.length ? 'ERROR' : 'VALID';
        }
        resultMap.set(r.id, errs);
      }
      setRows(updated);
      return resultMap;
    } finally {
      setIsValidating(false);
    }
  };

  const handleValidateSelection = async () => {
    if (!selectedRows.length)
      return Swal.fire('Info', 'No rows selected.', 'info');
    const map = await validateRows(selectedRows);
    const withErr = selectedRows.filter(
      r => (map.get(r.id) || []).length > 0,
    ).length;
    Swal.fire(
      'Validation Completed',
      withErr
        ? `${withErr} row(s) have errors.`
        : 'All selected rows are valid.',
      withErr ? 'warning' : 'success',
    );
  };

  const handleGenerateXml = async () => {
    if (!selectedRows.length)
      return Swal.fire('Info', 'Select at least one row to generate.', 'info');
    // Run validation and use returned map to determine which rows are valid
    const validationMap = await validateRows(selectedRows);
    const validRows = selectedRows.filter(
      r => (validationMap.get(r.id) || []).length === 0,
    );
    if (!validRows.length)
      return Swal.fire('Error', 'No valid rows to generate.', 'error');

    setIsGenerating(true);
    setProgress(0);

    const updated = rows.map(r => ({ ...r }));
    const step = Math.ceil(100 / Math.max(1, validRows.length));
    for (let i = 0; i < validRows.length; i++) {
      const r = validRows[i];
      const idx = updated.findIndex(x => x.id === r.id);
      if (idx >= 0) {
        // Do not mark as GENERATED optimistically. Wait for server
        // confirmation (refetch) so UI reflects authoritative state.
      }
      setProgress(p => Math.min(100, p + step));
      await new Promise(res => setTimeout(res, 70));
    }
    setRows(updated);

    // Server-side export: request blob stream (combined XML)
    try {
      const payload = { invoiceIds: validRows.map(r => r.id) } as Record<
        string,
        unknown
      >;
      const resp = await exportXmlMutation.mutateAsync(payload);
      const blob = resp.data;

      const filename = getFilenameFromResponse(resp);
      const serverXml = await blobToText(blob);
      const clientXml = buildXml(validRows);
      const xmlToUse = isValidServerXml(serverXml) ? serverXml : clientXml;

      // Download and preview authoritative XML
      try {
        downloadStringAsFile(xmlToUse, filename);
        setPreviewXml(xmlToUse);
      } catch {
        /* ignore download/preview errors */
      }

      // Persist into local queue for UI
      persistQueueItem(filename, xmlToUse, validRows.length);

      // Best-effort refetch authoritative rows
      await tryRefetch(refetchList);
    } catch {
      // Fallback: build client XML and persist/download locally
      const xml = buildXml(validRows);
      const filename = getFilenameFromResponse({}, 'efaktur_export');
      downloadStringAsFile(xml, filename);

      // Do not mark rows as GENERATED on fallback/error. Keep optimistic
      // local state unchanged and rely on refetch to show authoritative
      // statuses when network recovers.

      persistQueueItem(filename, xml, validRows.length);
      await tryRefetch(refetchList);
    }

    setIsGenerating(false);
    setProgress(100);

    Swal.fire(
      'Success',
      `Generated ${validRows.length} invoice(s) to XML.`,
      'success',
    );
  };

  // Generate XML for a single invoice (must be VALID)
  const handleGenerateOne = async (invoiceId: string) => {
    setIsGenerating(true);
    try {
      // Do not optimistically mark as GENERATED. Wait for server's
      // authoritative xml_generated_at/xml_status via refetch.

      const resp = await exportXmlMutation.mutateAsync({
        invoiceIds: [invoiceId],
      });
      const blob = resp.data;

      const filename = getFilenameFromResponse(resp);
      const serverText = await blobToText(blob);

      // Download file
      try {
        downloadStringAsFile(serverText || '', filename);
      } catch {
        /* ignore */
      }

      // Show server text if available
      if (serverText) setPreviewXml(serverText);

      // Best-effort refetch authoritative rows
      await tryRefetch(refetchList);

      Swal.fire('Success', 'Invoice generated to XML.', 'success');
    } catch {
      Swal.fire('Error', 'Failed to generate XML for invoice.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePreviewCombined = () => {
    if (!selectedRows.length)
      return Swal.fire('Info', 'Select at least one row to preview.', 'info');
    // Try server-side preview combined first
    (async () => {
      try {
        const resp = await previewCombinedMutation.mutateAsync({
          invoiceIds: selectedRows.map(r => r.id),
        });
        const xml = resp?.data || resp;
        setPreviewXml(xml as string);
      } catch {
        // fallback to client build
        setPreviewXml(buildXml(selectedRows));
      }
    })();
  };

  const handleDownloadErrors = () => {
    const ids = filtered
      .filter(r => r.xml_status === 'ERROR' && r.xml_errors.length)
      .map(r => r.id);
    if (!ids.length)
      return Swal.fire('Info', 'No error rows on current filter.', 'info');
    (async () => {
      try {
        const resp = await downloadErrorsMutation.mutateAsync({
          invoiceIds: ids,
        });
        const blob = resp.data;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const suffix = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        a.setAttribute('download', `xml_validation_errors_${suffix}.csv`);
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 300);
        return;
      } catch {
        /* fallback to client CSV */
      }
      // fallback
      const errRows = filtered.filter(
        r => r.xml_status === 'ERROR' && r.xml_errors.length,
      );
      const csv = [
        ['invoice_id', 'invoice_number', 'errors'].join(','),
        ...errRows.map(r =>
          [r.id, r.invoice_number, r.xml_errors.join(' | ').replace(/"/g, '""')]
            .map(x => `"${x}"`)
            .join(','),
        ),
      ].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const suffix = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      a.setAttribute('download', `xml_validation_errors_${suffix}.csv`);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 300);
    })();
  };

  // ===== CLEAR GENERATED (Ungenerate)
  const isClearing = Boolean(
    (clearGeneratedMutation as unknown as { isLoading?: boolean })?.isLoading,
  );

  const handleClearGeneratedOne = async (invoiceId: string) => {
    const confirm = await Swal.fire({
      title: 'Ungenerate?',
      text: 'This will clear stored preview and mark the invoice as NOT_GENERATED.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, ungenerate',
    });
    if (!confirm.isConfirmed) return;
    try {
      await clearGeneratedMutation.mutateAsync({ invoiceId });
      // optimistic UI update
      setRows(prev =>
        prev.map(r =>
          r.id === invoiceId
            ? {
                ...r,
                xml_status: 'NOT_GENERATED',
                xml_errors: [],
                generated_at: null,
              }
            : r,
        ),
      );
      // refetch authoritative rows
      try {
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        await refetchList?.();
      } catch {
        /* ignore */
      }
      Swal.fire('Success', 'Invoice preview cleared.', 'success');
    } catch {
      Swal.fire('Error', 'Failed to clear generated preview.', 'error');
    }
  };

  const handleClearGeneratedBulk = async () => {
    const ids = selectedRows
      .filter(r => r.xml_status === 'GENERATED')
      .map(r => r.id);
    if (!ids.length)
      return Swal.fire('Info', 'No generated invoices selected.', 'info');
    const confirm = await Swal.fire({
      title: 'Ungenerate selected?',
      text: `This will clear stored previews for ${ids.length} invoice(s).`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, ungenerate',
    });
    if (!confirm.isConfirmed) return;
    try {
      await clearGeneratedMutation.mutateAsync({ invoiceIds: ids });
      setRows(prev =>
        prev.map(r =>
          ids.includes(r.id)
            ? {
                ...r,
                xml_status: 'NOT_GENERATED',
                xml_errors: [],
                generated_at: null,
              }
            : r,
        ),
      );
      clearSelection();
      try {
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        await refetchList?.();
      } catch {
        /* ignore */
      }
      Swal.fire('Success', `Cleared ${ids.length} invoice(s).`, 'success');
    } catch {
      Swal.fire('Error', 'Failed to clear generated previews.', 'error');
    }
  };

  // Print helper (adapted from ComponentOutputTaxInvoiceDraft)
  const tablePrintRef = useRef<HTMLDivElement>(null);
  const handlePrint = () => {
    const now = new Date().toLocaleString('id-ID');
    const summary: string[] = [];
    // include basic meta like count of selected vs total
    const totalRows = filtered.length;
    const selectedCount = selectedRows.length;
    if (selectedCount) summary.push(`Selected: ${selectedCount}`);
    summary.push(`Total rows: ${fmtNum(totalRows)}`);

    const thead = `<thead><tr><th style="width:160px">Invoice</th><th style="width:120px">Date</th><th style="width:200px">Customer</th><th style="width:120px">Serial</th><th style="width:140px">Grand Total</th><th style="width:140px">XML Status</th></tr></thead>`;
    const tbody = `<tbody>${filtered
      .map(r => {
        const row = r as OutputInvoiceRow;
        return `<tr><td>${escapeHtml(
          row.invoice_number || '',
        )}</td><td>${escapeHtml(row.invoice_date || '')}</td><td>${escapeHtml(
          row.customer_name || '',
        )}</td><td>${escapeHtml(
          String(row.serial_number || '-'),
        )}</td><td style="text-align:right">${fmtNum(
          Number(row.grand_total) || 0,
        )}</td><td>${escapeHtml(row.xml_status || '')}</td></tr>`;
      })
      .join('')}
    ${
      filtered.length === 0
        ? `<tr><td colspan="6" style="text-align:center;padding:24px;color:#64748b;font-style:italic">No data for current filter</td></tr>`
        : ''
    }</tbody>`;

    const html = `<!DOCTYPE html><html><head><title>Generate XML - eFaktur</title><meta charset="utf-8"/><style>@page{size:A4 landscape;margin:14mm;}html,body{font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,'Noto Sans',sans-serif;font-size:12px;color:#0f172a;}h1{font-size:18px;margin:0 0 4px;font-weight:600;letter-spacing:.5px}.meta{font-size:11px;color:#475569;margin-bottom:12px;display:flex;flex-wrap:wrap;gap:12px}.summary{background:#f1f5f9;border:1px solid #e2e8f0;padding:8px 10px;border-radius:6px;margin:0 0 14px;display:flex;flex-wrap:wrap;gap:10px}table{width:100%;border-collapse:separate;border-spacing:0;box-shadow:0 0 0 1px #e2e8f0;border-radius:8px;overflow:hidden}thead th{background:#f8fafc;color:#0f172a;font-weight:600;text-align:left;padding:8px 10px;font-size:11px;border-bottom:1px solid #e2e8f0;position:sticky;top:0}tbody td{padding:6px 10px;border-bottom:1px solid #f1f5f9;vertical-align:top}tbody tr:nth-child(even) td{background:#fcfdfe}tbody tr{break-inside:avoid}footer{margin-top:14px;font-size:10px;color:#64748b;text-align:right}.watermark{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;font-size:56px;font-weight:700;color:#0f172a0d;pointer-events:none;user-select:none}</style></head><body><div class="watermark">CONFIDENTIAL</div><header><h1>Generate XML (e-Faktur Export)</h1><div class="meta"><span>Generated: ${now}</span><span>${summary.join(
      ' • ',
    )}</span></div></header><main><table>${thead}${tbody}</table></main><footer>Generated by ERP Taxation Module • ${now}</footer><script>window.addEventListener('load',()=>{setTimeout(()=>{window.print();},40);});</script></body></html>`;

    const win = window.open('', '_blank');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
    }
  };

  // ===== Columns (pakai RenderDataTableTaxation)
  type TableRow = OutputInvoiceRow & { [k: string]: unknown };

  const cols = [
    {
      accessor: 'select',
      title: '',
      render: (row: TableRow) => (
        <input
          type='checkbox'
          checked={isChecked(row.id as string)}
          onChange={() => toggleOne(row.id as string)}
        />
      ),
    },
    {
      accessor: 'invoice_number',
      title: t('invoice_number') || 'Invoice Number',
      render: (row: TableRow) => (
        <span style={{ minWidth: 150, display: 'inline-block' }}>
          {row.invoice_number}
        </span>
      ),
    },
    {
      accessor: 'invoice_date',
      title: t('invoice_date') || 'Invoice Date',
      render: (row: TableRow) => (
        <span style={{ minWidth: 110, display: 'inline-block' }}>
          {row.invoice_date}
        </span>
      ),
    },
    // Taxpayer and Branch columns removed
    {
      accessor: 'customer_name',
      title: t('customer') || 'Customer',
      render: (row: TableRow) => (
        <span style={{ minWidth: 180, display: 'inline-block' }}>
          {row.customer_name}
        </span>
      ),
    },
    {
      accessor: 'serial_number',
      title: t('serial_number') || 'Serial',
      render: (row: TableRow) => (
        <span style={{ minWidth: 140, display: 'inline-block' }}>
          {row.serial_number || '-'}
        </span>
      ),
    },
    {
      accessor: 'errors',
      title: 'Errors',
      render: (row: TableRow) => {
        const errs = (row.xml_errors as string[]) || [];
        if (!errs.length)
          return (
            <span style={{ minWidth: 140, display: 'inline-block' }}>-</span>
          );
        const short =
          errs[0].length > 40 ? `${errs[0].slice(0, 37)}...` : errs[0];
        return (
          <span
            title={errs.join('\n')}
            style={{ minWidth: 200, display: 'inline-block' }}
            className='text-rose-600 text-sm'
          >
            {short} {errs.length > 1 ? `(+${errs.length - 1})` : ''}
          </span>
        );
      },
    },
    {
      accessor: 'grand_total',
      title: t('grand_total') || 'Grand Total',
      render: (row: TableRow) => (
        <span style={{ minWidth: 110, display: 'inline-block' }}>
          {new Intl.NumberFormat('id-ID').format(row.grand_total as number)}
        </span>
      ),
    },
    {
      accessor: 'status_id',
      title: t('status') || 'Status',
      render: (row: TableRow) => (
        <span style={{ minWidth: 110, display: 'inline-block' }}>
          {row.status_id as string}
        </span>
      ),
    },
    {
      accessor: 'xml_status',
      title: 'XML',
      render: (row: TableRow) => {
        const st = row.xml_status as XmlStatus;
        const color =
          st === 'GENERATED'
            ? 'bg-green-100 text-green-800'
            : st === 'VALID'
              ? 'bg-blue-100 text-blue-800'
              : st === 'ERROR'
                ? 'bg-red-100 text-red-800'
                : 'bg-slate-100 text-slate-700';
        return (
          <span
            className={`inline-block rounded px-2 py-1 text-xs font-semibold ${color}`}
          >
            {st}
          </span>
        );
      },
    },
    {
      accessor: 'generated_at',
      title: 'Generated At',
      render: (row: TableRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.generated_at || '-'}
        </span>
      ),
    },
    {
      accessor: 'action',
      title: t('action') || 'Action',
      render: (row: TableRow) => (
        <div className='flex items-center justify-end gap-1'>
          <IconBtn
            title='Preview XML'
            onClick={async () => {
              try {
                const resp = await previewOneMutation.mutateAsync({
                  invoiceId: String(row.id),
                });
                const xml = resp?.data || resp;
                setPreviewXml(xml as string);
              } catch {
                setPreviewXml(buildXml([row as OutputInvoiceRow]));
              }
            }}
            className='!p-1.5'
          >
            <LucideEye className='h-4.5 w-4.5 text-blue-600' />
          </IconBtn>
          {!(row.xml_status === 'VALID' || row.xml_status === 'GENERATED') && (
            <IconBtn
              title='Validate'
              onClick={async () => {
                // Validate this single row and surface the result to the user.
                await validateRows([row as OutputInvoiceRow]);
                const one = rows.find(r => r.id === row.id);
                const hasErr = (one?.xml_status || row.xml_status) === 'ERROR';
                Swal.fire(
                  hasErr ? 'Invalid' : 'Valid',
                  hasErr
                    ? 'See error column for details.'
                    : 'Row is valid for XML generation.',
                  hasErr ? 'error' : 'success',
                );
              }}
              className='!p-1.5'
            >
              <Check className='h-4.5 w-4.5 text-emerald-600' />
            </IconBtn>
          )}
          {row.xml_status === 'VALID' && (
            <IconBtn
              title='Generate XML'
              onClick={async () => {
                await handleGenerateOne(String(row.id));
              }}
              disabled={isGenerating || apiLoading || isExporting}
              className='!p-1.5'
            >
              <FileText className='h-4.5 w-4.5 text-blue-600' />
            </IconBtn>
          )}
          {row.xml_status === 'GENERATED' && (
            <IconBtn
              title='Ungenerate'
              onClick={async () => {
                await handleClearGeneratedOne(String(row.id));
              }}
              disabled={isClearing || apiLoading}
              className='!p-1.5'
            >
              <LucideX className='h-4.5 w-4.5 text-rose-600' />
            </IconBtn>
          )}
        </div>
      ),
    },
  ];

  const handleResetFilters = () => {
    // Tax period removed; just clear selection
    clearSelection();
  };

  // ===== Top actions (moved outside table)
  const allSelectedValidated =
    selectedRows.length > 0 &&
    selectedRows.every(
      r => r.xml_status === 'VALID' || r.xml_status === 'GENERATED',
    );

  const TopActions = (
    <div className='w-full'>
      <div className='flex items-center justify-between gap-4'>
        {/* Left: Reset + helper */}
        <div className='flex items-center gap-3'>
          <button
            type='button'
            className='btn btn-outline-secondary btn-sm'
            onClick={handleResetFilters}
            title='Reset filters'
            aria-label='Reset filters'
          >
            Reset
          </button>
        </div>

        {/* Right: Actions (desktop) */}
        <div className='hidden md:flex items-center gap-2'>
          <IconBtn
            title={isPreviewingCombined ? 'Previewing…' : 'Preview Combined'}
            onClick={handlePreviewCombined}
            disabled={isPreviewingCombined}
          >
            <LucideEye className='h-5 w-5' />
          </IconBtn>

          <IconBtn
            title={
              isValidatingMut
                ? `Validating… ${progress}%`
                : !selectedRows.length
                  ? 'Validate (no selection)'
                  : allSelectedValidated
                    ? 'All selected rows are already validated'
                    : 'Validate'
            }
            onClick={handleValidateSelection}
            disabled={
              isValidatingMut || !selectedRows.length || allSelectedValidated
            }
          >
            <Check className='h-5 w-5 text-emerald-600' />
          </IconBtn>

          <IconBtn
            title={isGenerating ? `Generating… ${progress}%` : 'Generate XML'}
            onClick={handleGenerateXml}
            disabled={
              isGenerating || apiLoading || isExporting || !allSelectedValidated
            }
            className='!p-2'
          >
            <FileText className='h-5 w-5 text-blue-600' />
          </IconBtn>

          <IconBtn title='Download Errors' onClick={handleDownloadErrors}>
            <DownloadCloud className='h-5 w-5 text-rose-600' />
          </IconBtn>

          <IconBtn title='Print' onClick={handlePrint}>
            <LucidePrinter className='h-5 w-5' />
          </IconBtn>
        </div>
      </div>

      {/* Mobile actions: compact kebab menu + helper line */}
      <div className='mt-2 md:hidden flex items-center justify-between'>
        <Menu as='div' className='relative inline-block text-left'>
          <Menu.Button as={IconBtn} title='More actions'>
            <HiOutlineDotsVertical className='h-5 w-5' />
          </Menu.Button>
          <Transition
            as={Fragment}
            enter='transition ease-out duration-100'
            enterFrom='transform opacity-0 scale-95'
            enterTo='transform opacity-100 scale-100'
            leave='transition ease-in duration-75'
            leaveFrom='transform opacity-100 scale-100'
            leaveTo='transform opacity-0 scale-95'
          >
            <Menu.Items className='absolute right-0 z-10 mt-2 w-44 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none dark:bg-gray-800'>
              <div className='p-2 grid grid-cols-3 gap-2'>
                <Menu.Item>
                  {({ active }) => (
                    <IconBtn
                      title={
                        isPreviewingCombined
                          ? 'Previewing…'
                          : 'Preview Combined'
                      }
                      onClick={handlePreviewCombined}
                      disabled={isPreviewingCombined}
                      className={`${active ? 'bg-slate-100' : ''} !p-2`}
                    >
                      <LucideEye className='h-5 w-5' />
                    </IconBtn>
                  )}
                </Menu.Item>
                <Menu.Item>
                  {({ active }) => (
                    <IconBtn
                      title={
                        isValidatingMut
                          ? `Validating… ${progress}%`
                          : !selectedRows.length
                            ? 'Validate (no selection)'
                            : allSelectedValidated
                              ? 'All selected rows are already validated'
                              : 'Validate'
                      }
                      onClick={handleValidateSelection}
                      disabled={
                        isValidatingMut ||
                        !selectedRows.length ||
                        allSelectedValidated
                      }
                      className={`${active ? 'bg-slate-100' : ''} !p-2`}
                    >
                      <Check className='h-5 w-5 text-emerald-600' />
                    </IconBtn>
                  )}
                </Menu.Item>
                <Menu.Item>
                  {({ active }) => (
                    <IconBtn
                      title='Generate XML'
                      onClick={handleGenerateXml}
                      disabled={
                        isGenerating ||
                        apiLoading ||
                        isExporting ||
                        !allSelectedValidated
                      }
                      className={`${active ? 'bg-slate-100' : ''} !p-2`}
                    >
                      <FileText className='h-5 w-5 text-blue-600' />
                    </IconBtn>
                  )}
                </Menu.Item>
                <Menu.Item>
                  {({ active }) => (
                    <IconBtn
                      title='Download Errors'
                      onClick={handleDownloadErrors}
                      className={`${active ? 'bg-slate-100' : ''} !p-2`}
                    >
                      <DownloadCloud className='h-5 w-5 text-rose-600' />
                    </IconBtn>
                  )}
                </Menu.Item>
                <Menu.Item>
                  {({ active }) => (
                    <IconBtn
                      title='Print'
                      onClick={handlePrint}
                      className={`${active ? 'bg-slate-100' : ''} !p-2`}
                    >
                      <LucidePrinter className='h-5 w-5' />
                    </IconBtn>
                  )}
                </Menu.Item>
                <Menu.Item>
                  {({ active }) => (
                    <IconBtn
                      title='Ungenerate Selected'
                      onClick={handleClearGeneratedBulk}
                      disabled={
                        isClearing ||
                        !selectedRows.some(r => r.xml_status === 'GENERATED')
                      }
                      className={`${active ? 'bg-slate-100' : ''} !p-2`}
                    >
                      <LucideX className='h-5 w-5 text-rose-600' />
                    </IconBtn>
                  )}
                </Menu.Item>
              </div>
            </Menu.Items>
          </Transition>
        </Menu>
      </div>
    </div>
  );

  return (
    <div className='space-y-6'>
      <div className='space-y-1'>
        <h1 className='text-xl font-semibold'>
          Generate XML (e-Faktur Output)
        </h1>
        <p className='text-sm text-slate-600'>
          Pilih invoice yang sudah APPROVED/POSTED dan valid, lalu generate file
          XML e-Faktur (bisa bulk).
        </p>
      </div>

      {/* Filters + Actions Row */}
      <div className='flex flex-col flex-end gap-4 lg:items-end'>
        {TopActions}
      </div>

      <div ref={tablePrintRef}>
        <RenderDataTableTaxation<TableRow>
          title='Eligible Invoices'
          data={filtered as TableRow[]}
          columns={cols}
          isLoading={apiLoading}
          refetch={() => void refetchList?.()}
          exportCSV={undefined}
          toolbarButtons={[
            { key: 'export-txt', show: false },
            { key: 'bulk-insert', show: false },
            { key: 'create', show: false },
            { key: 'export-csv', show: false },
            { key: 'print', show: false }, // kita pakai tombol print sendiri agar konsisten
          ]}
          action='R'
          detailPath='/taxation/vat/output_invoice/draft'
          primaryKeyField='id'
          onEditRow={undefined}
          onBulkInsert={undefined}
          onPrint={handlePrint}
          tableRef={tablePrintRef}
          sectionOrder={['columns', 'search']}
        />
      </div>

      {/* Preview Modal */}
      <Transition appear show={!!previewXml} as={Fragment}>
        <Dialog
          open={!!previewXml}
          onClose={() => setPreviewXml(null)}
          as='div'
        >
          <div className='fixed inset-0 z-[998] bg-[black]/60 overflow-y-auto'>
            <div className='flex min-h-screen items-start justify-center px-4'>
              <Dialog.Panel className='panel my-8 w-full max-w-4xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
                <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                  <h5 className='text-lg font-bold'>Preview XML</h5>
                  <button
                    onClick={() => setPreviewXml(null)}
                    className='text-white-dark hover:text-dark'
                  >
                    <LucideX />
                  </button>
                </div>
                <div className='p-5'>
                  <pre className='max-h-[70vh] overflow-auto whitespace-pre-wrap rounded bg-slate-100 p-3 text-xs'>
                    {previewXml}
                  </pre>
                  <div className='mt-4 flex justify-end gap-2'>
                    <button
                      className='btn btn-outline-secondary'
                      onClick={() => {
                        if (!previewXml) return;
                        navigator.clipboard.writeText(previewXml);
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
                        if (!previewXml) return;
                        const blob = new Blob([previewXml], {
                          type: 'application/xml;charset=utf-8;',
                        });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        const previewSuffix = new Date()
                          .toISOString()
                          .slice(0, 10)
                          .replace(/-/g, '');
                        a.setAttribute(
                          'download',
                          `efaktur_preview_${previewSuffix}.xml`,
                        );
                        document.body.appendChild(a);
                        a.click();
                        a.remove();
                        setTimeout(() => URL.revokeObjectURL(url), 300);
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

export default ComponentGenerateXml;
