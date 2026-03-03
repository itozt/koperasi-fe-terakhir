'use client';
import { XCircle } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';

import { useAssignPicked } from '@/hooks/taxation/vat/output_invoice/assign_serial/useAssignPicked';
import { useAutoAssign } from '@/hooks/taxation/vat/output_invoice/assign_serial/useAutoAssign';
import { useCancelAssignment } from '@/hooks/taxation/vat/output_invoice/assign_serial/useCancelAssignment';
import { useDropdownOutputInvoice } from '@/hooks/taxation/vat/output_invoice/draft/useDropdownOutputInvoice';
import { useGetOutputInvoiceById } from '@/hooks/taxation/vat/output_invoice/draft/useGetOutputInvoiceById';
import { useGetInvoiceSerialNumbersByRange } from '@/hooks/taxation/vat/output_invoice/serial_number_list/useGetByRangeVatSerialNumberList';
import useGetSerialRanges from '@/hooks/taxation/vat/output_invoice/serial_ranges/useGetSerialRanges';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

import {
  computeAvailableSerials,
  computeEligibleRanges,
} from './_components/assign-utils';
import InvoiceSelector from './_components/invoice-selector';

function getStringFrom(obj: unknown, keys: string[], fallback = ''): string {
  if (!obj || typeof obj !== 'object') return fallback;
  const rec = obj as Record<string, unknown>;
  for (const k of keys) {
    const v = rec[k];
    if (typeof v === 'string') return v;
    if (typeof v === 'number') return String(v);
  }
  return fallback;
}

function getNullableStringFrom(obj: unknown, keys: string[]): string | null {
  if (!obj || typeof obj !== 'object') return null;
  const rec = obj as Record<string, unknown>;
  for (const k of keys) {
    const v = rec[k];
    if (typeof v === 'string') return v;
    if (typeof v === 'number') return String(v);
    if (v === null) return null;
  }
  return null;
}

function getStatusString(obj: unknown): string | null {
  if (!obj || typeof obj !== 'object') return null;
  const rec = obj as Record<string, unknown>;
  const s = rec['status'];
  if (typeof s === 'string') return s;
  if (s && typeof s === 'object') {
    const inner = s as Record<string, unknown>;
    if (typeof inner.value === 'string') return inner.value;
    if (typeof inner.code === 'string') return inner.code;
    if (typeof inner.id === 'string') return inner.id;
  }
  return null;
}

/**
 * ============================
 *  Local shapes used by this component
 * ============================
 */
type Id = string;
type InvStatus = 'DRAFT' | 'POSTED' | 'CANCELLED';
type SerialStatus = 'AVAILABLE' | 'RESERVED' | 'USED';

interface InvoiceItem {
  id: Id;
  invoice_number: string;
  invoice_date: string; // YYYY-MM-DD
  customer_name: string;
  dpp_total: number;
  vat_total: number;
  grand_total: number;
  taxpayer_id: string;
  taxpayer?: { company_name?: string };
  branch_id: string;
  branch?: { branch_name?: string };
  // prefer `upload_status` (string code). keep legacy `status_id` compatibility where present
  upload_status?: InvStatus | string | null;
  // legacy field (optional)
  status_id?: InvStatus | string | null;
  serial_id?: Id | null;
  serial_number?: string | null;
}

interface RangeItem {
  id: Id;
  branch_id: string;
  start_serial: string; // e.g. 010.25-0000001
  end_serial: string; // e.g. 010.25-0000100
  effective_from: string; // YYYY-MM-DD
  effective_to?: string | null; // YYYY-MM-DD | null
}

interface SerialItem {
  id: Id;
  range_id: Id;
  serial_number: string;
  status: SerialStatus;
  reserved_at?: string | null;
  used_at?: string | null;
  notes?: string | null;
}

/** Shape returned by the dropdown API (partial) */
type DropdownItemShape = {
  id?: string;
  invoice_number?: string;
  invoice_date?: string;
  customer_name?: string;
  dpp_total?: number;
  vat_total?: number;
  grand_total?: number;
  upload_status?: string | null;
  status_id?: string | null;
};

// serial/date helpers replaced by dedicated utilities in components/serial-utils and components/assign-utils

// Production: no seeded invoices. We'll rely on the dropdown API for invoices.

// Production: ranges come from server. No seeded ranges.

// Production: serials come from server. No seeded serials.

// Stable empty invoice used as a fallback to avoid recreating the object each render
const EMPTY_INVOICE: InvoiceItem = {
  id: '',
  invoice_number: '',
  invoice_date: new Date().toISOString().slice(0, 10),
  customer_name: '',
  dpp_total: 0,
  vat_total: 0,
  grand_total: 0,
  taxpayer_id: '',
  branch_id: '',
  upload_status: 'DRAFT',
  status_id: 'DRAFT',
  serial_id: null,
  serial_number: null,
};

/**
 * ============================
 *  COMPONENT
 * ============================
 */
const ComponentAssignSerial: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  // --- Selected invoice id (keeps in sync with ?invoice_id=)
  const invoiceIdParam = searchParams?.get('invoice_id') ?? null;
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<
    string | undefined
  >(invoiceIdParam || undefined);

  // Local store (simulasi server state). We'll merge real dropdown data when available.
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  // Ranges: prefer server-provided ranges; fall back to seeded ranges while loading
  const serialRangesQ = useGetSerialRanges({
    includeDeleted: false,
    pageSize: 1000,
  });
  const ranges: RangeItem[] = React.useMemo(() => {
    const items = serialRangesQ.data?.data ?? [];
    if (!items || !items.length) return [];
    return (items as unknown[]).map(it => {
      const id = getStringFrom(it, ['id']) || String(it);
      // prefer explicit branch_id, then branchId, then tenant_id (prefix to avoid numeric collision)
      const tenant = getStringFrom(it, ['tenant_id', 'tenantId']);
      const branchIdRaw =
        getStringFrom(it, ['branch_id', 'branchId']) ||
        (tenant ? `tenant-${tenant}` : 'br-1');
      // effective_from: prefer explicit, otherwise use created_date createdDate (take YYYY-MM-DD)
      const rawEff = getStringFrom(it, [
        'effective_from',
        'effectiveFrom',
        'created_date',
        'createdDate',
      ]);
      const effectiveFrom = rawEff ? rawEff.slice(0, 10) : '';
      return {
        id,
        branch_id: branchIdRaw,
        start_serial: getStringFrom(it, [
          'start_serial',
          'startSerial',
          'prefix',
        ]),
        end_serial: getStringFrom(it, ['end_serial', 'endSerial']),
        effective_from: effectiveFrom,
        effective_to: getNullableStringFrom(it, [
          'effective_to',
          'effectiveTo',
        ]),
      } as RangeItem;
    });
  }, [serialRangesQ.data]);
  const [serials, setSerials] = useState<SerialItem[]>([]);

  // Use output-invoice dropdown hook to populate invoice selector and summary where possible.
  const outputDropdown = useDropdownOutputInvoice();

  // Merge dropdown items with local seeds: prefer real data but keep seed metadata (status, serials, branch)
  // We intentionally only depend on `selectedRangeId` here. The refetch
  // function is stored in `serialRefetchRef` and updated in a separate
  // effect. Including `serialNumbersQ` in this dependency array can cause
  // repeated re-runs because the query object may change on each fetch.

  useEffect(() => {
    // outputDropdown.data is an array of dropdown items (or undefined)
    const items = outputDropdown.data || [];
    if (!items.length) return; // keep seeds until we have dropdown data
    // Dropdown items received - prefer server data (no debug logging in prod)
    setInvoices((prevInvoices: InvoiceItem[]) => {
      const merged: InvoiceItem[] = (items as DropdownItemShape[]).map(
        (it: DropdownItemShape) => {
          // Prefer the current in-memory `prevInvoices` entry so we preserve local updates
          const seed = prevInvoices.find(
            (s: InvoiceItem) =>
              s.invoice_number === it.invoice_number || s.id === it.id,
          );
          return {
            id: it.id || seed?.id || String(it.invoice_number || ''),
            invoice_number: it.invoice_number || seed?.invoice_number || '',
            invoice_date: it.invoice_date || seed?.invoice_date || '',
            customer_name: it.customer_name || seed?.customer_name || '',
            dpp_total:
              (typeof it.dpp_total === 'number' && it.dpp_total) ||
              Number(seed?.dpp_total || 0),
            vat_total:
              (typeof it.vat_total === 'number' && it.vat_total) ||
              Number(seed?.vat_total || 0),
            grand_total:
              (typeof it.grand_total === 'number' && it.grand_total) ||
              Number(seed?.grand_total || 0),
            taxpayer_id:
              seed?.taxpayer_id || (seed?.taxpayer?.company_name ?? ''),
            taxpayer: seed?.taxpayer,
            branch_id: seed?.branch_id || seed?.branch?.branch_name || 'br-1',
            branch: seed?.branch,
            // If we don't have status info from backend, assume DRAFT so user can assign (reasonable default).
            upload_status: it.upload_status || seed?.upload_status || 'DRAFT',
            status_id:
              it.status_id ||
              it.upload_status ||
              seed?.status_id ||
              seed?.upload_status ||
              'DRAFT',
            // Prefer server-provided serial fields when present
            serial_id:
              (getNullableStringFrom(it as unknown, ['serial_id']) as
                | string
                | null) ??
              seed?.serial_id ??
              null,
            serial_number:
              getStringFrom(it as unknown, ['serial_number']) ||
              seed?.serial_number ||
              null,
          } as InvoiceItem;
        },
      );
      return merged;
    });
  }, [outputDropdown.data]);

  // Keep selectedInvoiceId in sync with invoices (default to first when available)
  useEffect(() => {
    if (!selectedInvoiceId && invoices.length) {
      setSelectedInvoiceId(invoices[0].id);
    }
  }, [invoices, selectedInvoiceId]);

  // --- Invoice aktif
  const invoiceSeed = useMemo(() => {
    return (
      invoices.find(i => i.id === selectedInvoiceId) ||
      invoices[0] ||
      EMPTY_INVOICE
    );
  }, [invoices, selectedInvoiceId]);

  // Fetch the full invoice detail when user selects an invoice
  const invoiceDetailQ = useGetOutputInvoiceById(selectedInvoiceId, true);
  type RelatedSalesShape = {
    customer_name?: string;
    customer?: { name?: string };
    sub_total?: number | string;
    tax?: number | string;
    total?: number | string;
    invoice_date?: string;
    // salesOrder nested structure (partial)
    salesOrder?: { customer?: { name?: string } };
  };

  type InvoiceDetailShape = {
    id?: string;
    invoice_number?: string;
    invoice_date?: string;
    upload_status?: string;
    relatedSalesInvoice?: { data?: RelatedSalesShape };
    relatedSalesDownPaymentInvoice?: { data?: RelatedSalesShape };
  };

  const displayedInvoice = (() => {
    if (!invoiceDetailQ.data) return invoiceSeed;
    const d = invoiceDetailQ.data as InvoiceDetailShape;
    const related =
      d.relatedSalesInvoice?.data || d.relatedSalesDownPaymentInvoice?.data;
    // Try to get invoice_date from multiple places: top-level, related payload, or seed
    const invoiceDateFromRelated = related?.invoice_date
      ? String(related.invoice_date)
      : undefined;
    const customerName =
      related?.customer_name ||
      related?.customer?.name ||
      related?.salesOrder?.customer?.name ||
      invoiceSeed.customer_name;
    const subTotalRaw = related?.sub_total;
    const totalRaw = related?.total;
    const taxRaw = related?.tax;
    const dpp = subTotalRaw ? Number(subTotalRaw) : invoiceSeed.dpp_total;
    const grand = totalRaw ? Number(totalRaw) : invoiceSeed.grand_total;
    const vat = taxRaw
      ? Number(taxRaw)
      : totalRaw && subTotalRaw
        ? Number(totalRaw) - Number(subTotalRaw)
        : invoiceSeed.vat_total;

    return {
      id: d.id ?? invoiceSeed.id,
      invoice_number: d.invoice_number ?? invoiceSeed.invoice_number,
      // prefer explicit top-level invoice_date, then related payload's invoice_date,
      // then fall back to invoiceSeed (dropdown/seed data) — normalize to YYYY-MM-DD
      invoice_date:
        (d.invoice_date as string) ||
        invoiceDateFromRelated ||
        invoiceSeed.invoice_date
          ? String(
              (d.invoice_date as string) ||
                invoiceDateFromRelated ||
                invoiceSeed.invoice_date,
            ).slice(0, 10)
          : '',
      customer_name: customerName,
      dpp_total: dpp,
      vat_total: vat,
      grand_total: grand,
      taxpayer_id: invoiceSeed.taxpayer_id,
      taxpayer: invoiceSeed.taxpayer,
      branch_id: invoiceSeed.branch_id,
      branch: invoiceSeed.branch,
      upload_status: d.upload_status || invoiceSeed.upload_status,
      status_id:
        d.upload_status || invoiceSeed.upload_status || invoiceSeed.status_id,
      serial_id: invoiceSeed.serial_id ?? null,
      serial_number: invoiceSeed.serial_number ?? null,
    } as InvoiceItem;
  })();

  // Keep `invoice` variable for existing logic compatibility (points to displayedInvoice)
  const invoice = displayedInvoice;

  // Normalized invoice status helper (supports legacy `status_id` if present)
  // Use optional chaining to avoid runtime errors when invoice is temporarily undefined
  const invoiceStatus = invoice?.upload_status ?? invoice?.status_id ?? 'DRAFT';

  // Reset pilihan saat ganti invoice
  useEffect(() => {
    setSelectedRangeId(undefined);
    setPickedSerialId(undefined);
  }, [selectedInvoiceId]);

  // Dropdown ganti invoice (handled by InvoiceSelector)
  const onChangeInvoice = (id: string) => {
    setSelectedInvoiceId(id);
    const p = new URLSearchParams(searchParams?.toString());
    p.set('invoice_id', id);
    router.push(`${pathname}?${p.toString()}`);
  };

  // ...existing code... (invoice selector extracted to InvoiceSelector component)

  // --- Ranges eligible (by branch + periode) via pure util
  const eligibleRanges = useMemo(() => {
    // computeEligibleRanges expects a LocalInvoice shape; normalize fields to match
    // If invoice_date is missing, do not compute eligible ranges — the invoice
    // cannot be matched to a period.
    if (!invoice.invoice_date) return [];

    // We intentionally do not match by branch_id here (the caller asked to
    // remove branch filtering). Build a minimal local invoice object used by
    // the util: id, invoice_date and status only.
    const localInv = {
      id: invoice.id,
      invoice_date: invoice.invoice_date,
      // branch_id is intentionally provided as an empty string to satisfy the
      // LocalInvoice type while keeping branch matching disabled (we don't
      // want computeEligibleRanges to filter by branch in this flow).
      branch_id: '',
      status_id: String(invoice.upload_status ?? invoice.status_id ?? 'DRAFT'),
    };

    // debug logging removed for production

    return computeEligibleRanges(ranges, localInv);
  }, [
    ranges,
    invoice.id,
    invoice.invoice_date,
    invoice.upload_status,
    invoice.status_id,
  ]);

  // Prepare a fast lookup (Set) of eligible range ids so validation is cheap
  const eligibleRangeIds = useMemo(() => {
    return new Set((eligibleRanges || []).map(r => r.id));
  }, [eligibleRanges]);

  // If there are no eligible ranges (e.g. invoice missing branch/date),
  // fall back to displaying all server-provided ranges so the table
  // shows data returned by `useGetSerialRanges`.
  const displayedRanges = useMemo(() => {
    const base =
      eligibleRanges && eligibleRanges.length ? eligibleRanges : ranges;
    // Sort displayed ranges by effective_from ascending (earliest first).
    return [...base].sort((a, b) => {
      const aFrom = a.effective_from || '';
      const bFrom = b.effective_from || '';
      return aFrom.localeCompare(bFrom);
    });
  }, [eligibleRanges, ranges]);

  // metrics removed: we no longer display allocation/used/reserved/available/progress columns

  // --- Pilihan range (opsional)
  const [selectedRangeId, setSelectedRangeId] = useState<string | undefined>(
    undefined,
  );

  // Fetch serial numbers for selected range from server (fallback to seed serials)
  const serialNumbersQ = useGetInvoiceSerialNumbersByRange(selectedRangeId, {
    includeRelation: true,
    includeDeleted: false,
  });

  // Keep a stable ref to the latest refetch function so we can call it from
  // effects that only depend on `selectedRangeId`. This avoids adding the
  // whole `serialNumbersQ` object to dependency arrays which can change on
  // every fetch and cause infinite loops.
  const serialRefetchRef = React.useRef<undefined | (() => void)>(undefined);
  useEffect(() => {
    serialRefetchRef.current = serialNumbersQ.refetch;
  }, [serialNumbersQ.refetch]);

  // When a range is selected, ensure we refetch serials for that range.
  // Clear current serials to avoid showing stale data while fetch is in-flight.
  // When the selected range changes we want to clear pick state and trigger
  // a refetch for serial numbers. Avoid depending on the entire `serialNumbersQ`
  // object (or its refetch function) because it may change during fetch and
  // cause this effect to re-run repeatedly -> infinite update loop.
  useEffect(() => {
    // reset picked serial when range changes
    setPickedSerialId(undefined);
    if (!selectedRangeId) {
      // if no range is selected, clear serials list
      setSerials([]);
      return;
    }

    // clear while loading
    setSerials([]);
    // trigger refetch via stable ref
    serialRefetchRef.current?.();
    // the mapping below will run when `serialNumbersQ.data` changes
  }, [selectedRangeId]);

  useEffect(() => {
    const payload = serialNumbersQ.data?.data ?? null;
    if (!payload || !payload.length) {
      // if server didn't return serials for the selected range, clear list to reflect no available serials
      if (selectedRangeId) {
        setSerials(prev =>
          prev.filter((s: SerialItem) => s.range_id !== selectedRangeId),
        );
      }
      return;
    }
    const mapped: SerialItem[] = (payload as unknown[]).map(p => {
      const statusStr = getStatusString(p) ?? null;

      return {
        id: getStringFrom(p, ['id']),
        range_id: getStringFrom(p, ['range_id', 'rangeId']),
        serial_number: getStringFrom(p, ['serial_number', 'serialNumber']),
        status: (statusStr as SerialStatus) || 'AVAILABLE',
        reserved_at: getNullableStringFrom(p, ['reserved_at', 'reservedAt']),
        used_at: getNullableStringFrom(p, ['used_at', 'usedAt']),
        notes: getNullableStringFrom(p, ['notes']) ?? null,
      } as SerialItem;
    });
    setSerials(mapped);
  }, [serialNumbersQ.data, selectedRangeId]);

  // --- Daftar serial AVAILABLE sesuai pilihan range / semua eligible ranges (pure util)
  const availableSerials = useMemo(() => {
    const fromUtil = computeAvailableSerials(
      serials,
      eligibleRanges,
      selectedRangeId,
    );
    if (fromUtil && fromUtil.length) return fromUtil;
    // Fallback: if util didn't return items (eg. eligibleRanges empty or util strict),
    // show server-provided serials that are AVAILABLE and match selected range (if any).
    return serials.filter(
      s =>
        s.status === 'AVAILABLE' &&
        (!selectedRangeId || s.range_id === selectedRangeId),
    );
  }, [serials, eligibleRanges, selectedRangeId]);

  // Show all available serials by default (pagination removed)
  const shownSerials = availableSerials;

  // --- Serial terpilih
  const [pickedSerialId, setPickedSerialId] = useState<string | undefined>(
    undefined,
  );

  // announcer for screen readers
  const [announcer, setAnnouncer] = useState('');

  // assign mutation hooks (server-side atomic assignment)
  const autoAssignMutation = useAutoAssign();
  const assignPickedMutation = useAssignPicked();
  const cancelAssignmentMutation = useCancelAssignment();

  // --- Validasi bisnis utama
  const alreadyAssigned = !!displayedInvoice.serial_number;
  const invoiceAssignable = invoiceStatus === 'DRAFT';
  const hasEligibleRange = eligibleRanges.length > 0;
  const hasAvailableSerial = availableSerials.length > 0;

  // NOTE: assignNow replaced by assignMutation which talks to mocked API and invalidates/refetches

  // --- Action: Auto-Assign Next (lowest globally within allowed ranges)
  const onAutoAssign = async () => {
    if (!invoiceAssignable) {
      Swal.fire(
        'Tidak bisa',
        `Invoice status ${invoiceStatus} tidak dapat di-assign.`,
        'warning',
      );
      return;
    }
    if (alreadyAssigned) {
      Swal.fire('Info', 'Invoice sudah memiliki serial.', 'info');
      return;
    }
    if (!hasEligibleRange) {
      Swal.fire(
        'Tidak ada Range',
        'Tidak ada range yang eligible untuk tanggal invoice.',
        'warning',
      );
      return;
    }
    if (!hasAvailableSerial) {
      Swal.fire(
        'Habis',
        'Tidak ada serial AVAILABLE pada range terpilih.',
        'warning',
      );
      return;
    }
    const ok = await Swal.fire({
      title: 'Auto-Assign',
      text: `Ambil nomor AVAILABLE terendah dari range eligible?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Ya, Assign',
    });
    if (!ok.isConfirmed) return;

    try {
      const resp = await autoAssignMutation.mutateAsync({
        invoiceId: invoice.id,
        eligibleRangeIds: Array.from(eligibleRangeIds),
      });
      // resp is unknown; read id and serial_number safely
      const assignedId = getStringFrom(resp, ['id']);
      const assignedSerial = getStringFrom(resp, [
        'serial_number',
        'serialNumber',
      ]);

      // update local state if we have the serial in local list
      if (assignedId) {
        setSerials(prev =>
          prev.map(s =>
            s.id === assignedId
              ? {
                  ...s,
                  status: 'USED',
                  used_at: new Date().toISOString().slice(0, 10),
                }
              : s,
          ),
        );
      }
      // update invoice summary
      setInvoices(prev =>
        prev.map(inv =>
          inv.id === invoice.id
            ? {
                ...inv,
                serial_id: assignedId || null,
                serial_number: assignedSerial || null,
              }
            : inv,
        ),
      );

      const msg = assignedSerial
        ? `Serial ${assignedSerial} di-assign.`
        : 'Serial di-assign.';
      setAnnouncer(msg);
      Swal.fire('Berhasil', msg, 'success');
      router.push(`/taxation/vat/output_invoice/draft/${invoice.id}`);
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string } | undefined;
      if (e && e.status === 409) {
        const res = await Swal.fire({
          title: 'Conflict',
          text: 'Serial sudah ter-assign oleh user lain.',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Refresh Lists',
          cancelButtonText: 'Pick another',
        });
        if (res.isConfirmed) {
          // Clear local state and trigger refetch of server data
          setInvoices([]);
          setSerials([]);
          try {
            await Promise.all([
              outputDropdown.refetch?.(),
              serialNumbersQ.refetch?.(),
            ]);
          } catch {
            /* ignore refetch errors here */
          }
        }
        return;
      }
      const msg = (e && e.message) || 'Gagal assign.';
      setAnnouncer(msg);
      Swal.fire('Error', msg, 'error');
    }
  };

  // --- Action: Assign Picked (by user selection)
  const onAssignPicked = async () => {
    // Dev debug logging removed
    if (!invoiceAssignable) {
      Swal.fire(
        'Tidak bisa',
        `Invoice status ${invoiceStatus} tidak dapat di-assign.`,
        'warning',
      );
      return;
    }
    if (alreadyAssigned) {
      Swal.fire('Info', 'Invoice sudah memiliki serial.', 'info');
      return;
    }
    if (!pickedSerialId) {
      Swal.fire('Error', 'Belum memilih serial.', 'error');
      return;
    }
    const chosen =
      availableSerials.find(s => s.id === pickedSerialId) ||
      serials.find(s => s.id === pickedSerialId);
    // removed debug logging
    if (!chosen) {
      Swal.fire('Error', 'Serial tidak ditemukan.', 'error');
      return;
    }
    if (!eligibleRangeIds.has(chosen.range_id)) {
      // Log helpful details before showing the user-facing alert so we can
      // inspect why the chosen serial's range isn't considered eligible.
      // helper debug removed
      Swal.fire(
        'Tidak Eligible',
        'Serial tidak berada pada range yang eligible.',
        'error',
      );
      return;
    }
    if (chosen.status !== 'AVAILABLE') {
      Swal.fire(
        'Tidak Tersedia',
        `Serial ${chosen.serial_number} status ${chosen.status}.`,
        'error',
      );
      return;
    }
    const ok = await Swal.fire({
      title: 'Assign Serial',
      text: `Assign serial ${chosen.serial_number} ke invoice?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Ya, Assign',
    });
    if (!ok.isConfirmed) return;

    try {
      await assignPickedMutation.mutateAsync({
        invoiceId: invoice.id,
        serialId: chosen.id,
      });
      setSerials(prev =>
        prev.map(s =>
          s.id === chosen.id
            ? {
                ...s,
                status: 'USED',
                used_at: new Date().toISOString().slice(0, 10),
              }
            : s,
        ),
      );
      setInvoices(prev =>
        prev.map(inv =>
          inv.id === invoice.id
            ? {
                ...inv,
                serial_id: chosen.id,
                serial_number: chosen.serial_number,
              }
            : inv,
        ),
      );
      const msg = `Serial ${chosen.serial_number} di-assign.`;
      setAnnouncer(msg);
      Swal.fire('Berhasil', msg, 'success');
      router.push(`/taxation/vat/output_invoice/draft/${invoice.id}`);
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string } | undefined;
      if (e && e.status === 409) {
        const res = await Swal.fire({
          title: 'Conflict',
          text: 'Serial sudah ter-assign oleh user lain.',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Refresh Lists',
          cancelButtonText: 'Pick another',
        });
        if (res.isConfirmed) {
          setInvoices([]);
          setSerials([]);
          try {
            await Promise.all([
              outputDropdown.refetch?.(),
              serialNumbersQ.refetch?.(),
            ]);
          } catch {
            /* ignore refetch errors here */
          }
        }
        return;
      }
      const msg = (e && e.message) || 'Gagal assign.';
      setAnnouncer(msg);
      Swal.fire('Error', msg, 'error');
    }
  };

  /**
   * ============================
   *  TABLES (pakai RenderDataTableTaxation)
   * ============================
   */
  // Range table rows & cols
  type RangeRow = {
    id: string;
    start_serial: string;
    end_serial: string;
    effective_from: string;
    effective_to: string;
    action?: string;
  };
  // Map visible ranges into table rows. We intentionally avoid
  // showing allocation/used/reserved/available/progress columns here
  // per request — the table will only show serial bounds and effective
  // dates, plus the action column.
  const rangeRows: RangeRow[] = displayedRanges.map(r => ({
    id: r.id,
    start_serial: r.start_serial,
    end_serial: r.end_serial,
    effective_from: r.effective_from,
    effective_to: r.effective_to || '-',
  }));
  interface ColumnDef<T> {
    accessor: keyof T | string;
    title: string;
    render?: (row: T) => React.ReactNode;
  }
  const rangeCols: ColumnDef<RangeRow>[] = [
    { accessor: 'start_serial', title: 'Start Serial' },
    { accessor: 'end_serial', title: 'End Serial' },
    { accessor: 'effective_from', title: 'Effective From' },
    { accessor: 'effective_to', title: 'Effective To' },
    {
      accessor: 'action',
      title: 'Action',
      render: (r: RangeRow) => (
        <button
          type='button'
          className={`btn btn-sm ${
            selectedRangeId === r.id ? 'btn-primary' : 'btn-outline-primary'
          }`}
          onClick={() => {
            setSelectedRangeId(prev => (prev === r.id ? undefined : r.id));
            setPickedSerialId(undefined);
          }}
        >
          {selectedRangeId === r.id ? 'Selected' : 'Select'}
        </button>
      ),
    },
  ];

  // Serial table rows & cols (AVAILABLE only untuk assign)
  type SerialRow = {
    id: string;
    serial_number: string;
    status: SerialStatus;
    reserved_at: string;
    used_at: string;
    notes: string;
    action?: string;
  };
  const serialRows: SerialRow[] = shownSerials.map(s => ({
    id: s.id,
    serial_number: s.serial_number,
    status: s.status,
    reserved_at: s.reserved_at || '-',
    used_at: s.used_at || '-',
    notes: s.notes || '',
  }));
  const serialCols: ColumnDef<SerialRow>[] = [
    {
      accessor: 'serial_number',
      title: 'Serial Number',
      render: (r: SerialRow) => (
        <span
          className={
            pickedSerialId === r.id ? 'font-semibold text-blue-600' : ''
          }
        >
          {r.serial_number}
        </span>
      ),
    },
    { accessor: 'status', title: 'Status' },
    { accessor: 'reserved_at', title: 'Reserved At' },
    { accessor: 'used_at', title: 'Used At' },
    { accessor: 'notes', title: 'Notes' },
    {
      accessor: 'action',
      title: 'Action',
      render: (r: SerialRow) => (
        <button
          type='button'
          className={`btn btn-sm ${
            pickedSerialId === r.id ? 'btn-secondary' : 'btn-outline-primary'
          }`}
          onClick={() =>
            setPickedSerialId(prev => (prev === r.id ? undefined : r.id))
          }
          aria-label={`Pick ${r.serial_number}`}
          aria-pressed={pickedSerialId === r.id}
        >
          {pickedSerialId === r.id ? 'Picked' : 'Pick'}
        </button>
      ),
    },
  ];

  // Hide semua toolbar default supaya fokus ke tugas assign
  const hideToolbar = [
    { key: 'create', show: false },
    { key: 'bulk-insert', show: false },
    { key: 'bulk-insert-csv', show: false },
    { key: 'bulk-insert-txt', show: false },
    { key: 'export-csv', show: false },
    { key: 'export-txt', show: false },
    { key: 'export-excel', show: false },
    { key: 'print', show: false },
  ];

  // Right actions (sticky di header tabel kanan)
  const rightActions = (
    <div className='flex flex-wrap items-center gap-2'>
      <button
        type='button'
        className='btn btn-primary btn-sm'
        onClick={onAutoAssign}
        disabled={
          !invoiceAssignable ||
          alreadyAssigned ||
          !hasEligibleRange ||
          !hasAvailableSerial
        }
        title={
          !invoiceAssignable
            ? `Invoice status ${invoiceStatus}`
            : alreadyAssigned
              ? 'Invoice sudah punya serial'
              : !hasEligibleRange
                ? 'Tidak ada range eligible'
                : !hasAvailableSerial
                  ? 'Tidak ada serial AVAILABLE'
                  : 'Auto-assign next'
        }
      >
        Auto-Assign Next
      </button>
      <button
        type='button'
        className='btn btn-outline-secondary btn-sm'
        onClick={onAssignPicked}
        disabled={!invoiceAssignable || alreadyAssigned || !pickedSerialId}
        title={!pickedSerialId ? 'Pilih serial dulu' : 'Assign picked serial'}
      >
        Assign Picked
      </button>
    </div>
  );

  /**
   * ============================
   *  RESPONSIVE LAYOUT
   * ============================
   */
  return (
    <div className='space-y-6'>
      {/* a11y announcer for assign actions */}
      <div aria-live='polite' className='sr-only' id='assign-announcer'>
        {announcer}
      </div>

      {/* Header + Invoice Selector */}
      <div className='flex flex-col gap-4 md:flex-row md:items-end md:justify-between'>
        <div>
          <h1 className='text-xl font-semibold'>Assign Serial Number (NSFP)</h1>
          <p className='text-sm text-slate-500'>
            Pilih range & nomor <span className='font-semibold'>AVAILABLE</span>{' '}
            untuk invoice DRAFT.
          </p>
        </div>
        <InvoiceSelector
          invoices={invoices.map(i => {
            // Prefer primitive `upload_status` returned by backend. Fall back to legacy `status_id`.
            const raw = (i.upload_status ?? i.status_id) as string | undefined;
            const valid =
              raw === 'DRAFT' || raw === 'POSTED' || raw === 'CANCELLED'
                ? raw
                : 'DRAFT';
            return {
              id: i.id,
              invoice_number: i.invoice_number,
              customer_name: i.customer_name,
              // expose serial_id so InvoiceSelector can render an assigned badge
              serial_id: i.serial_id ?? null,
              // keep status_id compatibility but sourced from upload_status when available
              status_id: valid as InvStatus,
              // also expose upload_status directly for components that understand it
              upload_status: i.upload_status ?? null,
            };
          })}
          selectedInvoiceId={selectedInvoiceId ?? ''}
          onChangeInvoice={onChangeInvoice}
          isLoading={outputDropdown.isLoading}
        />
      </div>

      {/* Serial table pagination handled by internal list controls (show-more removed) */}

      {/* Alerts & Guards */}
      {!invoiceAssignable && (
        <div className='rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700'>
          Invoice status <b>{invoiceStatus}</b> tidak dapat di-assign.
        </div>
      )}
      {/** assigned alert removed; assigned badge now shown in Invoice Summary */}
      {eligibleRanges.length === 0 && displayedRanges.length === 0 && (
        <div className='rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700'>
          Tidak ada range yang eligible
        </div>
      )}

      {/* Invoice Summary (responsive grid) */}
      <div className='panel'>
        <div className='mb-4 flex items-center justify-between gap-3'>
          <div className='flex items-center gap-3'>
            <h2 className='text-lg font-semibold'>Invoice Summary</h2>
            {/* Show ASSIGNED badge when invoice has a serial (icon-only) */}
            {!invoiceDetailQ.isLoading && invoice.serial_id && (
              <span
                className='inline-flex items-center justify-center rounded-full bg-green-100 p-1 text-green-800'
                title='Assigned'
                aria-hidden={false}
                role='img'
              >
                {/* check-circle icon (accessible via title) */}
                <svg
                  xmlns='http://www.w3.org/2000/svg'
                  width='16'
                  height='16'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  className='h-4 w-4'
                >
                  <title>Assigned</title>
                  <path d='M22 11.08V12a10 10 0 1 1-5.93-9.14' />
                  <polyline points='22 4 12 14.01 9 11.01' />
                </svg>
              </span>
            )}
          </div>
          <div className='flex items-center gap-2'>
            {invoiceDetailQ.isLoading ? (
              <div className='h-6 w-20 rounded bg-slate-200 animate-pulse' />
            ) : (
              <span className='badge bg-primary'>{invoiceStatus}</span>
            )}
            {/* Cancel assignment action for assigned drafts */}
            {!invoiceDetailQ.isLoading &&
              invoice.serial_id &&
              invoiceStatus === 'DRAFT' && (
                <button
                  type='button'
                  className='btn btn-sm btn-outline-danger'
                  onClick={async () => {
                    const ok = await Swal.fire({
                      title: 'Cancel Assignment',
                      text: `Batalkan assignment serial ${invoice.serial_number} ?`,
                      icon: 'warning',
                      showCancelButton: true,
                      confirmButtonText: 'Ya, Batalkan',
                    });
                    if (!ok.isConfirmed) return;
                    try {
                      await cancelAssignmentMutation.mutateAsync({
                        invoiceId: invoice.id,
                      });
                      // update local invoice list to remove serial
                      setInvoices(prev =>
                        prev.map(inv =>
                          inv.id === invoice.id
                            ? { ...inv, serial_id: null, serial_number: null }
                            : inv,
                        ),
                      );
                      setSerials(prev =>
                        prev.map(s =>
                          s.id === invoice.serial_id
                            ? { ...s, status: 'AVAILABLE', used_at: null }
                            : s,
                        ),
                      );
                      Swal.fire(
                        'Berhasil',
                        'Assignment dibatalkan.',
                        'success',
                      );
                      // refetch dropdown & serials
                      try {
                        await Promise.all([
                          outputDropdown.refetch?.(),
                          serialNumbersQ.refetch?.(),
                        ]);
                      } catch {
                        /* ignore refetch errors */
                      }
                    } catch (err: unknown) {
                      const e = err as
                        | { status?: number; message?: string }
                        | undefined;
                      const msg =
                        (e && e.message) || 'Gagal batalkan assignment.';
                      Swal.fire('Error', msg, 'error');
                    }
                  }}
                  aria-label='Cancel Assignment'
                  title='Batalkan assignment'
                >
                  {/* circle-x / cancel icon (use shared lucide-react icon) */}
                  <XCircle className='h-4 w-4' aria-hidden='true' />
                </button>
              )}
          </div>
        </div>
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3'>
          <div>
            <div className='text-xs text-slate-500'>Invoice Number</div>
            <div className='font-medium'>
              {invoiceDetailQ.isLoading ? (
                <div className='h-4 w-40 rounded bg-slate-200 animate-pulse' />
              ) : (
                invoice.invoice_number
              )}
            </div>
          </div>
          <div>
            <div className='text-xs text-slate-500'>Invoice Date</div>
            <div className='font-medium'>
              {invoiceDetailQ.isLoading ? (
                <div className='h-4 w-28 rounded bg-slate-200 animate-pulse' />
              ) : (
                invoice.invoice_date
              )}
            </div>
          </div>
          <div>
            <div className='text-xs text-slate-500'>Customer</div>
            <div className='font-medium'>
              {invoiceDetailQ.isLoading ? (
                <div className='h-4 w-48 rounded bg-slate-200 animate-pulse' />
              ) : (
                invoice.customer_name
              )}
            </div>
          </div>
          <div>
            <div className='text-xs text-slate-500'>DPP</div>
            <div className='font-medium'>
              {invoiceDetailQ.isLoading ? (
                <div className='h-4 w-24 rounded bg-slate-200 animate-pulse' />
              ) : (
                new Intl.NumberFormat('id-ID').format(invoice.dpp_total)
              )}
            </div>
          </div>
          <div>
            <div className='text-xs text-slate-500'>VAT</div>
            <div className='font-medium'>
              {invoiceDetailQ.isLoading ? (
                <div className='h-4 w-24 rounded bg-slate-200 animate-pulse' />
              ) : (
                new Intl.NumberFormat('id-ID').format(invoice.vat_total)
              )}
            </div>
          </div>
          <div>
            <div className='text-xs text-slate-500'>Grand Total</div>
            <div className='font-medium'>
              {invoiceDetailQ.isLoading ? (
                <div className='h-4 w-32 rounded bg-slate-200 animate-pulse' />
              ) : (
                new Intl.NumberFormat('id-ID').format(invoice.grand_total)
              )}
            </div>
          </div>
          <div>
            <div className='text-xs text-slate-500'>Customer</div>
            <div className='font-medium'>
              {invoiceDetailQ.isLoading ? (
                <div className='h-4 w-40 rounded bg-slate-200 animate-pulse' />
              ) : (
                invoice.customer_name
              )}
            </div>
          </div>
          {!invoiceDetailQ.isLoading && invoice.serial_number && (
            <div className='xl:col-span-3 sm:col-span-2 col-span-1'>
              <div className='text-xs text-slate-500'>Serial</div>
              <div className='mt-1 flex items-center gap-2'>
                <span className='inline-flex items-center rounded-md bg-slate-100 px-3 py-1 text-sm font-medium text-slate-800'>
                  {invoice.serial_number}
                </span>
                {/* optionally show used date if available in seed */}
                {invoice.serial_id && (
                  <small className='text-xs text-slate-500'>
                    ID: {invoice.serial_id}
                  </small>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Grid content: Ranges (left) + Serials (right) */}
      <div className='grid grid-cols-1 gap-6 2xl:grid-cols-3'>
        {/* LEFT: Ranges */}
        <div className='2xl:col-span-1'>
          <RenderDataTableTaxation<RangeRow>
            title='Eligible Ranges'
            data={rangeRows}
            columns={rangeCols}
            isLoading={false}
            primaryKeyField='id'
            toolbarButtons={hideToolbar}
            // Small screens: fokus ke search, columns; tanpa toolbar
            sectionOrder={['columns', 'search']}
          />
        </div>

        {/* RIGHT: Serials */}
        <div className='2xl:col-span-2'>
          <RenderDataTableTaxation<SerialRow>
            title='Serial Numbers (AVAILABLE)'
            data={serialRows}
            columns={serialCols}
            isLoading={serialNumbersQ.isLoading}
            primaryKeyField='id'
            rightSection={rightActions}
            toolbarButtons={hideToolbar}
            sectionOrder={['columns', 'search', 'rightSection']}
          />
          {serialNumbersQ.isLoading && (
            <div className='mt-2 flex items-center gap-2 text-sm text-slate-500'>
              <div className='h-4 w-24 rounded bg-slate-200 animate-pulse' />
              <div>Loading serial numbers…</div>
            </div>
          )}
          {/* Info footnote untuk reserved/used (awareness case) */}
          <div className='mt-3 text-xs text-slate-500'>
            Catatan: Nomor berstatus <b>RESERVED</b> atau <b>USED</b> tidak
            ditampilkan di tabel ini.
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComponentAssignSerial;
