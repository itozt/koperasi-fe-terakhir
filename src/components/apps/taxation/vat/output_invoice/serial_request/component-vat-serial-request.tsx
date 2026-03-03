'use client';
import {
  Check as IconChecks,
  Eye as IconEye,
  Trash2 as IconTrashLines,
  X as IconX,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import Swal from 'sweetalert2';

import type { SerialRequestForm } from '@/hooks/taxation/vat/output_invoice/serial_request/types';
import { useBulkCreateSerialRequests } from '@/hooks/taxation/vat/output_invoice/serial_request/useBulkCreateVatSerialRequest';
import {
  useBulkHardDeleteSerialRequests,
  useBulkRestoreSerialRequests,
  useBulkSoftDeleteSerialRequests,
} from '@/hooks/taxation/vat/output_invoice/serial_request/useBulkDeleteRestoreSerialRequests';
import { useBulkSubmitSerialRequests } from '@/hooks/taxation/vat/output_invoice/serial_request/useBulkSubmitSerialRequests';
import { useCreateSerialRequest } from '@/hooks/taxation/vat/output_invoice/serial_request/useCreateSerialRequest';
import { useExportSerialRequestsXml } from '@/hooks/taxation/vat/output_invoice/serial_request/useExportSerialRequests';
import { useGenerateRangesSerialRequest } from '@/hooks/taxation/vat/output_invoice/serial_request/useGenerateRangesSerialRequest';
import { useImportSerialRequests } from '@/hooks/taxation/vat/output_invoice/serial_request/useImportSerialRequests';
import { useMassUpdateDraftSerialRequests } from '@/hooks/taxation/vat/output_invoice/serial_request/useMassUpdateDraftSerialRequests';
import { useSerialRequestList } from '@/hooks/taxation/vat/output_invoice/serial_request/useSerialRequestList';
import { useSubmitSerialRequest } from '@/hooks/taxation/vat/output_invoice/serial_request/useWorkflowSerialRequest';
import {
  useApproveSerialRequest,
  useCancelSerialRequest,
  useRejectSerialRequest,
} from '@/hooks/taxation/vat/output_invoice/serial_request/useWorkflowSerialRequest';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

import AxiosService from '@/services/axiosService';

import {
  ApproveBulkModal,
  ApproveModal,
  ApproveSerialRequestForm,
  buildStatusEntry,
  BulkModal,
  CancelModal,
  CancelSerialRequestForm,
  CreateModal,
  CreateSerialRequestForm,
  downloadText,
  ensureHistory,
  escapeHtml,
  fmtNum,
  GenerateRangesBulkModal,
  GenerateRangesModal,
  IconBtn,
  nowIso,
  RejectModal,
  RejectSerialRequestForm,
  SerialRequestEntity,
  SerialRequestStatus,
  SubmitModal,
  SubmitSerialRequestForm,
  toEntity,
  UpdateModal,
  ymd,
} from './_components';

// Small inline spinner used for buttons and inline status
const Spinner: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg
    className='animate-spin inline-block align-middle'
    width={size}
    height={size}
    viewBox='0 0 24 24'
    fill='none'
    xmlns='http://www.w3.org/2000/svg'
  >
    <circle
      cx='12'
      cy='12'
      r='10'
      stroke='currentColor'
      strokeWidth='4'
      strokeOpacity='0.25'
    />
    <path
      d='M22 12a10 10 0 00-10-10'
      stroke='currentColor'
      strokeWidth='4'
      strokeLinecap='round'
    />
  </svg>
);

/* =========================================================================================
  Component
========================================================================================= */
const ComponentVatSerialRequest: React.FC = () => {
  // Helper to log errors (uses project's logger which respects env) and show detailed Swal
  const showError = async (
    defaultMsg: string,
    ctx?: string,
    caught?: unknown,
  ) => {
    try {
      const logger = (await import('@/lib/logger')).default;
      if (caught) logger({ error: caught }, ctx ?? 'error');
    } catch (e) {
      // swallow logger errors
      // eslint-disable-next-line no-console
      console.debug('[showError] logger import failed', e);
    }
    const msg =
      (caught as unknown as { response?: { data?: { message?: string } } })
        ?.response?.data?.message ||
      (caught as unknown as { message?: string })?.message ||
      defaultMsg;
    Swal.fire('Error', msg, 'error');
  };

  // Normalize various generation response shapes into a simple result
  const determineGenerationSuccess = (gen: unknown) => {
    try {
      if (!gen)
        return {
          success: false,
          failedCount: 0,
          successfulIds: [] as string[],
        };
      const g = gen as Record<string, unknown>;
      const successfulIds: string[] = [];
      const arrSuccessful = Array.isArray(g['successful'])
        ? (g['successful'] as unknown[])
        : undefined;
      const arrFailed = Array.isArray(g['failed'])
        ? (g['failed'] as unknown[])
        : undefined;
      if (g['isSuccess'] === true || g['success'] === true) {
        if (arrSuccessful) {
          for (const s of arrSuccessful) {
            if (
              s &&
              typeof s === 'object' &&
              'id' in (s as Record<string, unknown>)
            ) {
              const id = (s as Record<string, unknown>)['id'];
              if (typeof id === 'string') successfulIds.push(id);
            }
          }
        }
        return { success: true, failedCount: 0, successfulIds };
      }
      if (arrSuccessful) {
        for (const s of arrSuccessful) {
          if (
            s &&
            typeof s === 'object' &&
            'id' in (s as Record<string, unknown>)
          ) {
            const id = (s as Record<string, unknown>)['id'];
            if (typeof id === 'string') successfulIds.push(id);
          }
        }
        const failedCount = arrFailed ? arrFailed.length : 0;
        return { success: failedCount === 0, failedCount, successfulIds };
      }
      const totalProcessed =
        typeof g['totalProcessed'] === 'number'
          ? (g['totalProcessed'] as number)
          : 0;
      if (totalProcessed > 0) {
        const failedCount = arrFailed ? arrFailed.length : 0;
        return { success: failedCount === 0, failedCount, successfulIds };
      }
      return { success: false, failedCount: 0, successfulIds: [] as string[] };
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('[determineGenerationSuccess] parse error', e);
      return { success: false, failedCount: 0, successfulIds: [] as string[] };
    }
  };

  // Attempt to refresh details for multiple ids; returns arrays of successes and failures
  const refreshMany = async (ids: string[]) => {
    const ok: string[] = [];
    const failed: string[] = [];
    for (const id of ids) {
      try {
        await refreshDetailUpsert(id);
        unmarkGenerating(id);
        ok.push(id);
      } catch (e) {
        failed.push(id);
        try {
          const logger = (await import('@/lib/logger')).default;
          logger({ id, error: e }, '[refreshMany] refresh failed');
        } catch (logErr) {
          // eslint-disable-next-line no-console
          console.debug('[refreshMany] logger import failed', logErr);
        }
      }
    }
    return { ok, failed };
  };

  /* ========= Data state ========= */
  const [rows, setRows] = useState<SerialRequestEntity[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const toggleSelect = (id: string) =>
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  const clearSelection = () => setSelectedIds(new Set());
  const selectedRows = useMemo(
    () => rows.filter(r => selectedIds.has(r.id)),
    [rows, selectedIds],
  );

  /* ========= Filters ========= */
  const [statusFilter, setStatusFilter] = useState<'' | SerialRequestStatus>(
    '',
  );
  const [yearFilter, setYearFilter] = useState<string>(''); // '2025' or ''
  // Local search removed; let internal table component handle searching.
  const [includeDeleted, setIncludeDeleted] = useState<boolean>(true);
  const [onlyDeleted, setOnlyDeleted] = useState<boolean>(false);
  const handleSetIncludeDeleted = (v: boolean) => {
    setIncludeDeleted(v);
    if (!v) setOnlyDeleted(false);
  };
  const handleSetOnlyDeleted = (v: boolean) => {
    setOnlyDeleted(v);
    if (v) setIncludeDeleted(true);
  };

  const sorted = useMemo(
    () =>
      [...rows].sort((a, b) => {
        // newest first by created_date
        const ad = (a.created_date || '').localeCompare(b.created_date || '');
        return ad === 0 ? a.request_code.localeCompare(b.request_code) : -ad; // desc
      }),
    [rows],
  );

  const filtered = useMemo(() => {
    return sorted.filter(r => {
      if (!includeDeleted && r.is_deleted) return false;
      if (onlyDeleted && !r.is_deleted) return false;
      if (statusFilter && r.status !== statusFilter) return false;
      if (yearFilter && String(r.year) !== yearFilter) return false;
      return true;
    });
  }, [sorted, includeDeleted, onlyDeleted, statusFilter, yearFilter]);

  // Helper: normalize ranges length whether backend sends array or { data: [] }
  const rangesCount = (x: { ranges?: unknown | null }): number => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const _x: any = x as any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const r: any = _x?.ranges;
    if (!r) return 0;
    if (Array.isArray(r)) return r.length;
    if (Array.isArray(r?.data)) return r.data.length;
    if (Array.isArray(r?.items)) return r.items.length;
    return 0;
  };

  const totals = useMemo(() => {
    const count = filtered.length;
    const reqQty = filtered.reduce((a, b) => a + b.quantity_requested, 0);
    const apprQty = filtered.reduce(
      (a, b) => a + (b.quantity_approved || 0),
      0,
    );
    const by = (st: SerialRequestStatus) =>
      filtered.filter(r => r.status === st).length;
    return {
      count,
      reqQty,
      apprQty,
      draft: by('DRAFT'),
      submitted: by('SUBMITTED'),
      approved: by('APPROVED'),
      rejected: by('REJECTED'),
      cancelled: by('CANCELLED'),
    };
  }, [filtered]);

  /* ========= Server data (list) ========= */
  const {
    data: listRes,
    isLoading,
    refetch,
  } = useSerialRequestList({
    includeRelation: 'ranges,status_history',
    includeDeleted,
    status: statusFilter || undefined,
    year: yearFilter ? Number(yearFilter) : undefined,
  });
  useEffect(() => {
    if (listRes?.data) {
      const mapped = listRes.data.map(d => toEntity(d));
      setRows(mapped);
    }
  }, [listRes]);

  /* ========= Bulk Delete/Restore hooks ========= */
  const softDeleteMutation = useBulkSoftDeleteSerialRequests();
  const hardDeleteMutation = useBulkHardDeleteSerialRequests();
  const restoreMutation = useBulkRestoreSerialRequests();
  const createMutation = useCreateSerialRequest();
  const submitMutation = useSubmitSerialRequest();
  const approveMutation = useApproveSerialRequest();
  const generateMutation = useGenerateRangesSerialRequest();
  const rejectMutation = useRejectSerialRequest();
  const cancelMutation = useCancelSerialRequest();
  const massUpdateMutation = useMassUpdateDraftSerialRequests();
  const bulkCreateMutation = useBulkCreateSerialRequests();
  const bulkSubmitMutation = useBulkSubmitSerialRequests();
  const exportXmlMutation = useExportSerialRequestsXml();
  const importMutation = useImportSerialRequests();

  // Derived loading flag: true when list fetch or any mutation is in-flight
  // Helper to detect loading state from various mutation hook return shapes
  const isMutationLoading = (m: unknown): boolean => {
    if (!m || typeof m !== 'object') return false;
    const mm = m as Record<string, unknown>;
    const isLoadingVal = mm['isLoading'];
    if (typeof isLoadingVal === 'boolean') return isLoadingVal;
    const statusVal = mm['status'];
    if (typeof statusVal === 'string') return statusVal === 'loading';
    return false;
  };

  const anyLoading = useMemo(() => {
    return (
      isLoading ||
      isMutationLoading(softDeleteMutation) ||
      isMutationLoading(hardDeleteMutation) ||
      isMutationLoading(restoreMutation) ||
      isMutationLoading(createMutation) ||
      isMutationLoading(submitMutation) ||
      isMutationLoading(approveMutation) ||
      isMutationLoading(generateMutation) ||
      isMutationLoading(rejectMutation) ||
      isMutationLoading(cancelMutation) ||
      isMutationLoading(massUpdateMutation) ||
      isMutationLoading(bulkCreateMutation) ||
      isMutationLoading(bulkSubmitMutation) ||
      isMutationLoading(exportXmlMutation) ||
      isMutationLoading(importMutation)
    );
  }, [
    isLoading,
    softDeleteMutation,
    hardDeleteMutation,
    restoreMutation,
    createMutation,
    submitMutation,
    approveMutation,
    generateMutation,
    rejectMutation,
    cancelMutation,
    massUpdateMutation,
    bulkCreateMutation,
    bulkSubmitMutation,
    exportXmlMutation,
    importMutation,
  ]);

  // Utility to download a Blob with a filename
  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('download', filename);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 300);
  };

  /* ========= Helpers to update one/many ========= */
  const upsert = (items: SerialRequestEntity[]) =>
    setRows(prev => {
      const map = new Map(prev.map(x => [x.id, x]));
      items.forEach(it => map.set(it.id, it));
      return Array.from(map.values());
    });
  // helper for local state patching (unused now for delete/restore paths)

  /* ========= Create ========= */
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CreateSerialRequestForm>({
    year: new Date().getFullYear(),
    request_date: ymd(new Date()),
    quantity_requested: 0,
    strategy: 'AUTO_GENERATE',
    notes: '',
  });
  const submitCreate = async () => {
    // Basic presence checks
    if (!createForm.request_date) {
      return Swal.fire('Validasi', 'Tanggal wajib diisi.', 'info');
    }
    const currentYear = new Date().getFullYear();
    // Year validation: 4 digits, >=2014, <= currentYear+1
    if (
      !createForm.year ||
      String(createForm.year).length !== 4 ||
      createForm.year < 2014 ||
      createForm.year > currentYear + 1
    ) {
      return Swal.fire(
        'Validasi',
        `Tahun harus 4 digit antara 2014 dan ${currentYear + 1}.`,
        'info',
      );
    }
    // Quantity: positive integer
    if (
      !createForm.quantity_requested ||
      createForm.quantity_requested < 1 ||
      !Number.isInteger(createForm.quantity_requested)
    ) {
      return Swal.fire(
        'Validasi',
        'Quantity harus bilangan bulat positif.',
        'info',
      );
    }
    // prefix removed — frontend no longer collects/validates prefix
    // Build backend form
    const payload: SerialRequestForm = {
      request_code: '',
      request_date: createForm.request_date,
      year: createForm.year,
      quantity_requested: createForm.quantity_requested,
      strategy: createForm.strategy,
      status: 'DRAFT',
      notes: createForm.notes ?? null,
    } as SerialRequestForm;
    try {
      const created = await createMutation.mutateAsync(payload);
      upsert([toEntity(created)]);
      setCreateOpen(false);
      Swal.fire('Created', 'Permintaan nomor seri dibuat (DRAFT).', 'success');
    } catch (caught) {
      await showError(
        'Gagal membuat request.',
        '[createRequest] createMutation error',
        caught,
      );
    }
  };

  /* ========= Submit ========= */
  const [submitOpen, setSubmitOpen] = useState(false);
  const [submitTarget, setSubmitTarget] = useState<SerialRequestEntity | null>(
    null,
  );
  const doSubmit = async (target: SerialRequestEntity) => {
    if (target.status !== 'DRAFT')
      return Swal.fire('Info', 'Hanya DRAFT yang bisa disubmit.', 'info');
    setSubmitTarget(target);
    setSubmitOpen(true);
  };
  const submitConfirm = async () => {
    if (!submitTarget) return;
    const payload: SubmitSerialRequestForm = { id: submitTarget.id };
    try {
      await submitMutation.mutateAsync(payload.id);
    } catch (caught) {
      return await showError(
        'Gagal submit.',
        '[submitConfirm] submitMutation error',
        caught,
      );
    }
    const next: SerialRequestEntity = {
      ...submitTarget,
      status: 'SUBMITTED',
      updated_date: nowIso(),
      status_history: ensureHistory(submitTarget.status_history, [
        buildStatusEntry('DRAFT', 'SUBMITTED', 'Submitted'),
      ]),
    };
    upsert([next]);
    setSubmitOpen(false);
    setSubmitTarget(null);
    Swal.fire('Submitted', 'Request dikirim untuk persetujuan.', 'success');
  };

  /* ========= Approve (with optional generate) ========= */
  const [approveOpen, setApproveOpen] = useState(false);
  const [approveForm, setApproveForm] = useState<ApproveSerialRequestForm>({
    id: '',
    quantity_approved: 0,
    generate_now: true,
    chunk_size: 100,
    effective_from: null,
    effective_to: null,
  });
  const openApprove = (r: SerialRequestEntity) => {
    if (r.status !== 'SUBMITTED')
      return Swal.fire('Info', 'Hanya SUBMITTED yang bisa di-approve.', 'info');
    setApproveForm({
      id: r.id,
      quantity_approved: r.quantity_requested,
      generate_now: r.strategy === 'AUTO_GENERATE',
      chunk_size: 100,
      effective_from: null,
      effective_to: null,
    });
    setApproveOpen(true);
  };
  // Track IDs currently being generated so UI can optimistically hide the action
  const [pendingGenerateIds, setPendingGenerateIds] = useState<Set<string>>(
    new Set(),
  );
  const markGenerating = (id: string) =>
    setPendingGenerateIds(prev => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  const unmarkGenerating = (id: string) =>
    setPendingGenerateIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  const approveConfirm = async () => {
    const r = rows.find(x => x.id === approveForm.id);
    if (!r) return;
    // Hard validation: quantity_approved must be between 1 and requested qty
    if (approveForm.quantity_approved < 1) {
      return Swal.fire('Validasi', 'Quantity approved minimal 1.', 'info');
    }
    if (approveForm.quantity_approved > r.quantity_requested) {
      return Swal.fire(
        'Validasi',
        `Quantity approved maksimal ${fmtNum(r.quantity_requested)}.`,
        'info',
      );
    }
    // Approve response generation shape (used inline via cast)

    // Call approve API and handle optional server-side generation
    let approveRes: unknown = null;
    try {
      const approvePayload = {
        id: approveForm.id,
        quantity_approved: approveForm.quantity_approved,
        generate_now: approveForm.generate_now,
        chunk_size: approveForm.chunk_size ?? undefined,
        // include effective dates when provided so server-generated ranges carry them
        ...('effective_from' in approveForm &&
        (approveForm as unknown as Record<string, unknown>).effective_from
          ? {
              effective_from: (
                approveForm as unknown as Record<string, unknown>
              ).effective_from,
            }
          : {}),
        ...('effective_to' in approveForm &&
        (approveForm as unknown as Record<string, unknown>).effective_to
          ? {
              effective_to: (approveForm as unknown as Record<string, unknown>)
                .effective_to,
            }
          : {}),
      } as unknown as {
        id: string;
        quantity_approved: number;
        generate_now?: boolean;
        chunk_size?: number | undefined;
        effective_from?: string | null;
        effective_to?: string | null;
      };

      approveRes = (await approveMutation.mutateAsync(
        approvePayload,
      )) as unknown;
    } catch (caught) {
      return await showError(
        'Gagal approve.',
        '[approveConfirm] approveMutation error',
        caught,
      );
    }

    if (approveForm.generate_now) {
      // mark pending generate so UI hides the action immediately
      markGenerating(approveForm.id);
      let genSuccess = false;
      try {
        const gen = (approveRes as { generation?: unknown })?.generation as
          | {
              isSuccess?: boolean;
              success?: boolean;
              successful?: unknown[];
              failed?: unknown[];
              totalProcessed?: number;
            }
          | undefined;

        // Determine success from multiple possible server shapes:
        // - explicit flags: isSuccess or success
        // - legacy shape: generation.successful[] present and generation.failed[] empty
        // - fallback: totalProcessed > 0 and no failed entries
        if (gen) {
          if (gen.isSuccess === true || gen.success === true) {
            genSuccess = true;
          } else if (
            Array.isArray(gen.successful) &&
            gen.successful.length > 0
          ) {
            const failedCount = Array.isArray(gen.failed)
              ? gen.failed.length
              : 0;
            genSuccess = failedCount === 0;
          } else if (
            typeof gen.totalProcessed === 'number' &&
            gen.totalProcessed > 0
          ) {
            const failedCount = Array.isArray(gen.failed)
              ? gen.failed.length
              : 0;
            genSuccess = failedCount === 0;
          } else {
            genSuccess = false;
          }
        } else {
          genSuccess = false;
        }

        if (genSuccess) {
          // refresh detail to reflect ranges created by the approve operation
          try {
            const { data } = await AxiosService.AxiosServiceTaxation.get(
              `/tax/serial-request/${approveForm.id}`,
              {
                params: {
                  includeRelation: 'ranges,status_history',
                  includeDeleted: true,
                },
              },
            );
            const updated = toEntity(data.data) as SerialRequestEntity;
            upsert([updated]);
            // close modal and show success now that we have fresh data
            // clear pending-generating flag now that refresh succeeded
            unmarkGenerating(approveForm.id);
            setApproveOpen(false);
            return void Swal.fire(
              'Approved',
              'Request disetujui dan ranges berhasil digenerate.',
              'success',
            );
          } catch (refreshErr) {
            // refresh failed but generation succeeded on server; keep the optimistic
            // pending flag and attempt background retries so the UI won't show
            // the Generate action prematurely.
            const logger = (await import('@/lib/logger')).default;
            logger(
              { id: approveForm.id, error: refreshErr },
              '[approveConfirm] refresh error after approve+generate',
            );

            // start background retry attempts
            const sleep = (ms: number) =>
              new Promise(res => setTimeout(res, ms));
            (async () => {
              const maxAttempts = 4;
              for (let attempt = 1; attempt <= maxAttempts; attempt++) {
                try {
                  await sleep(2000 * attempt); // backoff: 2s,4s,6s...
                  await refreshDetailUpsert(approveForm.id);
                  // successful refresh -> remove pending flag and stop
                  unmarkGenerating(approveForm.id);
                  logger(
                    { id: approveForm.id, attempt },
                    '[approveConfirm] refresh retry success',
                  );
                  return;
                } catch (e) {
                  logger(
                    { id: approveForm.id, attempt, error: e },
                    '[approveConfirm] refresh retry failed',
                  );
                }
              }
              // all retries failed: remove pending flag so UI becomes interactive again
              unmarkGenerating(approveForm.id);
              logger(
                { id: approveForm.id },
                '[approveConfirm] all refresh retries failed',
              );
            })();

            // close modal and show success (we already know server generated ranges)
            setApproveOpen(false);
            return void Swal.fire(
              'Approved',
              'Request disetujui dan ranges berhasil digenerate.',
              'success',
            );
          }
        }

        // generation not successful (either not attempted or failed)
        const next: SerialRequestEntity = {
          ...r,
          status: 'APPROVED',
          quantity_approved: approveForm.quantity_approved,
          updated_date: nowIso(),
          status_history: ensureHistory(r.status_history, [
            buildStatusEntry('SUBMITTED', 'APPROVED', 'Approved'),
          ]),
        };
        upsert([next]);
        setApproveOpen(false);
        Swal.fire(
          'Approved (Partial)',
          'Request disetujui, namun generate ranges gagal. Coba generate ulang dari aksi item.',
          'warning',
        );
      } finally {
        // Only unmark if generation was not attempted/successful. When generation
        // succeeded we either unmarked after a successful refresh or will unmark
        // in the background retry task above.
        if (!genSuccess) unmarkGenerating(approveForm.id);
      }
    } else {
      // No auto-generate requested: mark request as APPROVED locally and show success.
      const next: SerialRequestEntity = {
        ...r,
        status: 'APPROVED',
        quantity_approved: approveForm.quantity_approved,
        updated_date: nowIso(),
        status_history: ensureHistory(r.status_history, [
          buildStatusEntry('SUBMITTED', 'APPROVED', 'Approved'),
        ]),
      };
      upsert([next]);
      setApproveOpen(false);
      return void Swal.fire('Approved', 'Request disetujui.', 'success');
    }
  };

  // Reject modal state (define after approveConfirm)
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectForm, setRejectForm] = useState<RejectSerialRequestForm>({
    id: '',
    reason: '',
  });

  const openReject = (r: SerialRequestEntity) => {
    if (r.status !== 'SUBMITTED')
      return Swal.fire('Info', 'Hanya SUBMITTED yang bisa ditolak.', 'info');
    setRejectForm({ id: r.id, reason: '' });
    setRejectOpen(true);
  };
  const rejectConfirm = async () => {
    const r = rows.find(x => x.id === rejectForm.id);
    if (!r) return;
    try {
      await rejectMutation.mutateAsync({
        id: rejectForm.id,
        reason: rejectForm.reason,
      });
    } catch (caught) {
      return await showError(
        'Gagal reject.',
        '[rejectConfirm] rejectMutation error',
        caught,
      );
    }
    const next: SerialRequestEntity = {
      ...r,
      status: 'REJECTED',
      updated_date: nowIso(),
      notes: r.notes || rejectForm.reason,
      status_history: ensureHistory(r.status_history, [
        buildStatusEntry('SUBMITTED', 'REJECTED', rejectForm.reason),
      ]),
    };
    upsert([next]);
    setRejectOpen(false);
    Swal.fire('Rejected', 'Request ditolak.', 'error');
  };

  /* ========= Cancel ========= */
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelForm, setCancelForm] = useState<CancelSerialRequestForm>({
    id: '',
    reason: '',
  });
  const openCancel = (r: SerialRequestEntity) => {
    if (r.status !== 'DRAFT' && r.status !== 'SUBMITTED')
      return Swal.fire(
        'Info',
        'Cancel hanya untuk DRAFT atau SUBMITTED.',
        'info',
      );
    setCancelForm({ id: r.id, reason: '' });
    setCancelOpen(true);
  };
  const cancelConfirm = async () => {
    const r = rows.find(x => x.id === cancelForm.id);
    if (!r) return;
    try {
      await cancelMutation.mutateAsync({
        id: cancelForm.id,
        reason: cancelForm.reason || undefined,
      });
    } catch (caught) {
      return await showError(
        'Gagal cancel.',
        '[cancelConfirm] cancelMutation error',
        caught,
      );
    }
    const next: SerialRequestEntity = {
      ...r,
      status: 'CANCELLED',
      updated_date: nowIso(),
      notes: r.notes || cancelForm.reason || r.notes,
      status_history: ensureHistory(r.status_history, [
        buildStatusEntry(
          r.status,
          'CANCELLED',
          cancelForm.reason || 'Cancelled',
        ),
      ]),
    };
    upsert([next]);
    setCancelOpen(false);
    Swal.fire('Cancelled', 'Request dibatalkan.', 'success');
  };

  /* ========= Generate Ranges (post-approve) ========= */
  // Replaced by modal-driven flow: open modal to collect chunk_size and effective dates
  const [singleGenerateOpen, setSingleGenerateOpen] = useState(false);
  const [singleGenerateTarget, setSingleGenerateTarget] =
    useState<SerialRequestEntity | null>(null);
  const [singleGenerateForm, setSingleGenerateForm] = useState<{
    chunk_size: number | null;
    effective_from?: string | null;
    effective_to?: string | null;
  }>({ chunk_size: 100 });

  const openSingleGenerateModal = (r: SerialRequestEntity) => {
    if (r.status !== 'APPROVED')
      return Swal.fire('Info', 'Generate hanya untuk APPROVED.', 'info');
    if (r.ranges?.data?.length)
      return Swal.fire('Info', 'Ranges sudah ada untuk request ini.', 'info');
    setSingleGenerateTarget(r);
    setSingleGenerateForm({
      chunk_size: 100,
      effective_from: null,
      effective_to: null,
    });
    setSingleGenerateOpen(true);
  };

  const confirmSingleGenerate = async (opts?: {
    chunk_size?: number | null;
    effective_from?: string | null;
    effective_to?: string | null;
  }) => {
    const r = singleGenerateTarget;
    if (!r) return setSingleGenerateOpen(false);
    try {
      const payload = opts ?? {
        chunk_size: singleGenerateForm.chunk_size ?? 100,
        effective_from: singleGenerateForm.effective_from ?? undefined,
        effective_to: singleGenerateForm.effective_to ?? undefined,
      };
      const res = await performGenerateForId(r.id, payload);
      if (res.success) {
        Swal.fire(
          'Generated',
          `Ranges created for ${r.request_code}.`,
          'success',
        );
      } else {
        const msg =
          (res.error as unknown as { message?: string })?.message ||
          'Gagal generate ranges.';
        Swal.fire('Error', msg, 'error');
      }
    } finally {
      setSingleGenerateOpen(false);
      setSingleGenerateTarget(null);
    }
  };

  // Helper: refresh entity detail from server and upsert
  const refreshDetailUpsert = async (id: string) => {
    const { data } = await AxiosService.AxiosServiceTaxation.get(
      `/tax/serial-request/${id}`,
      {
        params: {
          includeRelation: 'ranges,status_history',
          includeDeleted: true,
        },
      },
    );
    const updated = toEntity(data.data) as SerialRequestEntity;
    upsert([updated]);
  };

  // Shared helper to perform generation for a single request id.
  // Centralizes mark/unmark, mutation call, success detection and refresh/upsert.
  const performGenerateForId = async (
    id: string,
    opts?: {
      chunk_size?: number | null;
      effective_from?: string | null;
      effective_to?: string | null;
    },
  ): Promise<{
    success: boolean;
    error?: unknown;
    generationInfo?: unknown;
  }> => {
    markGenerating(id);
    try {
      const genRes = await generateMutation.mutateAsync({
        id,
        chunk_size: opts?.chunk_size ?? undefined,
        effective_from: opts?.effective_from ?? undefined,
        effective_to: opts?.effective_to ?? undefined,
      });
      const genInfo = determineGenerationSuccess(genRes);
      if (!genInfo.success) {
        return { success: false, generationInfo: genInfo };
      }

      // Try to refresh UI detail for this id
      try {
        await refreshDetailUpsert(id);
      } catch (refreshErr) {
        try {
          const logger = (await import('@/lib/logger')).default;
          logger(
            { id, error: refreshErr },
            '[performGenerateForId] refresh error',
          );
        } catch (e) {
          // eslint-disable-next-line no-console
          console.debug('[performGenerateForId] logger import failed', e);
        }
      }

      return { success: true, generationInfo: genInfo };
    } catch (err) {
      try {
        const logger = (await import('@/lib/logger')).default;
        logger({ id, error: err }, '[performGenerateForId] generate error');
      } catch (e) {
        // eslint-disable-next-line no-console
        console.debug('[performGenerateForId] logger import failed', e);
      }
      return { success: false, error: err };
    } finally {
      unmarkGenerating(id);
    }
  };

  /* ========= Mass Update (DRAFT only) ========= */
  const [updateOpen, setUpdateOpen] = useState(false);
  const [updatePayload, setUpdatePayload] = useState<{
    year?: number;
    quantity_requested?: number;
    strategy?: SerialRequestEntity['strategy'];
    notes?: string | null;
  }>({});
  const applyMassUpdate = async () => {
    const targets = selectedRows.filter(r => r.status === 'DRAFT');
    if (!targets.length)
      return Swal.fire('Info', 'Tidak ada DRAFT yang bisa diupdate.', 'info');

    try {
      await massUpdateMutation.mutateAsync(
        targets.map(r => ({
          id: r.id,
          year: updatePayload.year ?? r.year,
          quantity_requested:
            updatePayload.quantity_requested ?? r.quantity_requested,
          strategy: updatePayload.strategy ?? r.strategy,
          notes:
            updatePayload.notes !== undefined ? updatePayload.notes : r.notes,
        })),
      );
    } catch (caught) {
      return await showError(
        'Gagal update.',
        '[applyMassUpdate] massUpdate error',
        caught,
      );
    }
    await refetch();
    setUpdateOpen(false);
    Swal.fire('Updated', `${targets.length} request diupdate.`, 'success');
  };

  /* ========= Delete (soft) ========= */
  const removeSelected = async () => {
    if (!selectedRows.length)
      return Swal.fire('Info', 'Pilih baris terlebih dahulu.', 'info');
    const { isConfirmed } = await Swal.fire({
      title: 'Soft Delete',
      text: `Tandai ${selectedRows.length} baris sebagai deleted?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete',
      confirmButtonColor: '#ef4444',
    });
    if (!isConfirmed) return;
    const ids = selectedRows.map(x => x.id);
    try {
      const res = await softDeleteMutation.mutateAsync(ids);
      await refetch();
      clearSelection();
      const okCount = res.successful.length;
      const errCount = res.errors?.length || 0;
      Swal.fire(
        'Soft Deleted',
        `Berhasil: ${okCount}${errCount ? ` • Gagal: ${errCount}` : ''}`,
        'success',
      );
    } catch (caught) {
      await showError(
        'Gagal soft delete.',
        '[removeSelected] softDelete error',
        caught,
      );
    }
  };

  // Restore soft-deleted rows
  const restoreSelected = async () => {
    const targets = selectedRows.filter(r => r.is_deleted);
    if (!targets.length)
      return Swal.fire(
        'Info',
        'Tidak ada baris (deleted) yang dipilih untuk restore.',
        'info',
      );
    const { isConfirmed } = await Swal.fire({
      title: 'Restore',
      text: `Pulihkan ${targets.length} baris dari status deleted?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, restore',
    });
    if (!isConfirmed) return;
    try {
      const res = await restoreMutation.mutateAsync(targets.map(x => x.id));
      await refetch();
      clearSelection();
      const okCount = res.successful.length;
      const errCount = res.errors?.length || 0;
      Swal.fire(
        'Restored',
        `Berhasil: ${okCount}${errCount ? ` • Gagal: ${errCount}` : ''}`,
        'success',
      );
    } catch (caught) {
      await showError(
        'Gagal restore.',
        '[restoreSelected] restore error',
        caught,
      );
    }
  };

  // Hard delete permanently removes from state; constrain to already soft-deleted to avoid accidental loss.
  const hardDeleteSelected = async () => {
    const targets = selectedRows.filter(r => r.is_deleted);
    if (!targets.length)
      return Swal.fire(
        'Info',
        'Pilih baris yang sudah soft-deleted untuk hard delete.',
        'info',
      );
    const { isConfirmed } = await Swal.fire({
      title: 'Hard Delete',
      text: `Hapus permanen ${targets.length} baris? Tindakan tidak dapat dibatalkan.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete permanently',
      confirmButtonColor: '#dc2626',
    });
    if (!isConfirmed) return;
    try {
      const res = await hardDeleteMutation.mutateAsync(targets.map(x => x.id));
      await refetch();
      clearSelection();
      const okCount = res.successful.length;
      const errCount = res.errors?.length || 0;
      Swal.fire(
        'Deleted',
        `Berhasil: ${okCount}${errCount ? ` • Gagal: ${errCount}` : ''}`,
        'success',
      );
    } catch (caught) {
      await showError(
        'Gagal hard delete.',
        '[hardDeleteSelected] hardDelete error',
        caught,
      );
    }
  };

  /* ========= CSV & Print ========= */
  const downloadCSV = () => {
    if (!filtered.length)
      return Swal.fire('Info', 'Tidak ada data pada filter saat ini.', 'info');
    const header = [
      'id',
      'request_code',
      'request_date',
      'year',
      'quantity_requested',
      'quantity_approved',
      'strategy',
      'status',
      'ranges_count',
      'notes',
      'created_date',
      'updated_date',
      'deleted',
    ];
    const csvRows = filtered.map(r => [
      r.id,
      r.request_code,
      r.request_date,
      String(r.year),
      String(r.quantity_requested),
      String(r.quantity_approved || ''),
      r.strategy,
      r.status,
      String(rangesCount(r)),
      (r.notes || '').replace(/"/g, '""'),
      r.created_date,
      r.updated_date || '',
      r.is_deleted ? 'Y' : 'N',
    ]);
    const csv = [
      header.join(','),
      ...csvRows.map(cols =>
        cols.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','),
      ),
    ].join('\n');
    downloadText(
      `serial_requests_${yearFilter || 'all'}.csv`,
      csv,
      'text/csv;charset=utf-8;',
    );
  };

  const printRef = useRef<HTMLDivElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  // Reusable Dropdown (outside-click closes)
  const Dropdown: React.FC<{
    label: string;
    className?: string;
    children: (_helpers: { close: () => void }) => React.ReactNode;
  }> = ({ label, className, children }) => {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement | null>(null);
    useEffect(() => {
      const onDocClick = (e: MouseEvent) => {
        if (!ref.current) return;
        if (!ref.current.contains(e.target as Node)) setOpen(false);
      };
      if (open) document.addEventListener('mousedown', onDocClick);
      return () => document.removeEventListener('mousedown', onDocClick);
    }, [open]);
    return (
      <div ref={ref} className={`relative ${className || ''}`}>
        <button
          type='button'
          className='btn btn-outline-secondary btn-sm'
          onClick={() => setOpen(o => !o)}
          aria-expanded={open}
        >
          {label}
        </button>
        {open && (
          <div className='absolute z-20 mt-1 min-w-[220px] rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-lg p-1'>
            {children({ close: () => setOpen(false) })}
          </div>
        )}
      </div>
    );
  };
  const handlePrint = () => {
    const now = new Date().toLocaleString('id-ID');
    const summary: string[] = [];
    if (yearFilter) summary.push(`Year: ${yearFilter}`);
    if (statusFilter) summary.push(`Status: ${statusFilter}`);
    // search summary removed (handled internally by table search UI)
    if (!includeDeleted) summary.push('Exclude Deleted');
    if (onlyDeleted) summary.push('Only Deleted');

    const thead = `<thead><tr>
      <th style="width:150px">Request Code</th>
      <th style="width:110px">Request Date</th>
      <th style="width:70px">Year</th>
      <th style="width:90px" class="num">Qty</th>
      <th style="width:90px" class="num">Approved</th>
      <th style="width:110px">Status</th>
      <th style="width:110px" class="num">#Ranges</th>
      <th style="width:200px">Notes</th>
    </tr></thead>`;

    const tbody = `<tbody>${filtered
      .map(
        r => `<tr>
          <td>${escapeHtml(r.request_code)}</td>
          <td>${escapeHtml(r.request_date)}</td>
          <td>${escapeHtml(String(r.year))}</td>
          <td class="num">${fmtNum(r.quantity_requested)}</td>
          <td class="num">${fmtNum(r.quantity_approved || 0)}</td>
          <td>${escapeHtml(r.status)}</td>
          <td class="num">${fmtNum(rangesCount(r))}</td>
          <td>${escapeHtml(r.notes || '—')}</td>
        </tr>`,
      )
      .join('')}${
      filtered.length === 0
        ? `<tr><td colspan="8" style="text-align:center;padding:24px;color:#64748b;font-style:italic">No data for current filter</td></tr>`
        : ''
    }</tbody>`;

    const html = `<!DOCTYPE html><html><head><title>Serial Number Requests</title>
      <meta charset="utf-8" />
      <style>
        @page { size: A4 landscape; margin: 14mm; }
        html,body { font-family: system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Noto Sans",sans-serif; font-size:12px; color:#0f172a; }
        h1 { font-size:18px; margin:0 0 4px; font-weight:600; letter-spacing:.5px; }
        .meta { font-size:11px; color:#475569; margin-bottom:12px; display:flex; flex-wrap:wrap; gap:12px; }
        .summary { background:#f1f5f9; border:1px solid #e2e8f0; padding:8px 10px; border-radius:6px; margin:0 0 14px; display:flex; flex-wrap:wrap; gap:10px; }
        table { width:100%; border-collapse:separate; border-spacing:0; box-shadow:0 0 0 1px #e2e8f0; border-radius:8px; overflow:hidden; }
        thead th { background:#f8fafc; color:#0f172a; font-weight:600; text-align:left; padding:8px 10px; font-size:11px; border-bottom:1px solid #e2e8f0; position:sticky; top:0; }
        tbody td { padding:6px 10px; border-bottom:1px solid #f1f5f9; vertical-align:top; }
        tbody tr:nth-child(even) td { background:#fcfdfe; }
        tbody tr { break-inside: avoid; }
        .num { text-align:right; white-space:nowrap; }
        footer { margin-top:14px; font-size:10px; color:#64748b; text-align:right; }
        .watermark { position:fixed; inset:0; display:flex; align-items:center; justify-content:center; font-size:56px; font-weight:700; color:#0f172a0d; pointer-events:none; user-select:none; }
      </style>
    </head><body>
      <div class="watermark">CONFIDENTIAL</div>
      <header>
        <h1>Serial Number Requests</h1>
        <div class="meta">
          <span>Generated: ${now}</span>
          <span>Total: ${totals.count}</span>
          <span>Req Qty: ${fmtNum(totals.reqQty)}</span>
          <span>Appr Qty: ${fmtNum(totals.apprQty)}</span>
          <span>Draft: ${totals.draft}</span>
          <span>Submitted: ${totals.submitted}</span>
          <span>Approved: ${totals.approved}</span>
          <span>Rejected: ${totals.rejected}</span>
          <span>Cancelled: ${totals.cancelled}</span>
        </div>
        ${
          summary.length
            ? `<div class="summary">${summary
                .map(s => `<span>${s}</span>`)
                .join('')}</div>`
            : ''
        }
      </header>
      <main><table>${thead}${tbody}</table></main>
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

  /* ========= Filters panel ========= */
  const Filters = (
    <div className='space-y-5 rounded-lg border border-slate-200 dark:border-slate-700 p-5 bg-white dark:bg-slate-800 shadow-sm'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <h3 className='text-base font-semibold tracking-wide'>Filters</h3>
        <div className='flex gap-2'>
          <button
            className='btn btn-outline-secondary btn-sm'
            onClick={() => {
              setStatusFilter('');
              setYearFilter('');
              setIncludeDeleted(true);
              setOnlyDeleted(false);
            }}
            title='Reset all filters'
          >
            Reset
          </button>
        </div>
      </div>

      {/* Primary filter controls */}
      <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-4'>
        <div className='md:col-span-2'>
          <label
            htmlFor='filter-status'
            className='text-[11px] uppercase font-medium tracking-wide text-slate-500 block mb-1'
          >
            Status
          </label>
          <select
            id='filter-status'
            className='form-select w-full h-9 text-sm'
            value={statusFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              setStatusFilter(
                (e.target.value as SerialRequestStatus | '') || '',
              )
            }
          >
            <option value=''>All</option>
            <option value='DRAFT'>DRAFT</option>
            <option value='SUBMITTED'>SUBMITTED</option>
            <option value='APPROVED'>APPROVED</option>
            <option value='REJECTED'>REJECTED</option>
            <option value='CANCELLED'>CANCELLED</option>
          </select>
        </div>
        <div className='md:col-span-2'>
          <label
            htmlFor='filter-year'
            className='text-[11px] uppercase font-medium tracking-wide text-slate-500 block mb-1'
          >
            Year
          </label>
          <input
            id='filter-year'
            type='number'
            min={2014}
            className='form-input w-full h-9 text-sm'
            value={yearFilter}
            onChange={e => setYearFilter(e.target.value)}
            placeholder='YYYY'
          />
        </div>
        <div className='flex flex-col justify-end gap-2 md:col-span-2'>
          <div className='flex flex-wrap gap-4 items-center'>
            <label className='inline-flex items-center gap-1 text-xs font-medium text-slate-600'>
              <input
                type='checkbox'
                className='form-checkbox'
                checked={includeDeleted}
                onChange={e => handleSetIncludeDeleted(e.target.checked)}
              />
              Include Deleted
            </label>
            <label className='inline-flex items-center gap-1 text-xs font-medium text-slate-600'>
              <input
                type='checkbox'
                className='form-checkbox'
                checked={onlyDeleted}
                onChange={e => handleSetOnlyDeleted(e.target.checked)}
              />
              Only Deleted
            </label>
          </div>
        </div>
      </div>

      {/* Summary chips */}
      <div className='flex flex-wrap gap-2 pt-1'>
        {[
          { label: 'Rows', value: fmtNum(totals.count) },
          { label: 'Req Qty', value: fmtNum(totals.reqQty) },
          { label: 'Appr Qty', value: fmtNum(totals.apprQty) },
          { label: 'Draft', value: totals.draft },
          { label: 'Submitted', value: totals.submitted },
          { label: 'Approved', value: totals.approved },
          { label: 'Rejected', value: totals.rejected },
          { label: 'Cancelled', value: totals.cancelled },
        ].map(chip => (
          <div
            key={chip.label}
            className='px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1'
          >
            <span className='text-slate-500 dark:text-slate-300'>
              {chip.label}:
            </span>
            <span className='font-semibold'>{chip.value}</span>
          </div>
        ))}
      </div>
    </div>
  );

  /* ========= Top actions ========= */
  const TopActions = (
    <div className='mt-2 p-3 md:p-4 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm'>
      <div className='flex flex-wrap items-center gap-2'>
        {/* Create group */}
        <button
          className='btn btn-primary btn-sm'
          onClick={() => setCreateOpen(true)}
          title='Create a new serial request'
          disabled={anyLoading}
        >
          {anyLoading ? (
            <span className='inline-flex items-center gap-2'>
              <Spinner size={12} />
              Create
            </span>
          ) : (
            'Create'
          )}
        </button>
        <button
          className='btn btn-outline-primary btn-sm'
          onClick={() => setBulkOpen(true)}
          title='Bulk Create (Paste)'
          disabled={anyLoading}
        >
          {isMutationLoading(bulkCreateMutation) ? (
            <span className='inline-flex items-center gap-2'>
              <Spinner size={12} />
              Bulk Create
            </span>
          ) : (
            'Bulk Create'
          )}
        </button>

        <div className='h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1' />

        {/* Draft operations */}
        <Dropdown label='Draft'>
          {({ close }) => (
            <>
              <button
                className='w-full text-left px-3 py-1.5 rounded hover:bg-slate-50 dark:hover:bg-slate-700/60 text-[13px] disabled:opacity-50 disabled:cursor-not-allowed'
                onClick={() => {
                  const drafts = selectedRows.filter(r => r.status === 'DRAFT');
                  if (!drafts.length) return;
                  const uniform = <K extends keyof SerialRequestEntity>(
                    key: K,
                  ): SerialRequestEntity[K] | undefined => {
                    const first = drafts[0][key];
                    return drafts.every(d => d[key] === first)
                      ? first
                      : undefined;
                  };
                  setUpdatePayload({
                    year: uniform('year'),
                    quantity_requested: uniform('quantity_requested'),
                    strategy: uniform('strategy'),
                    notes: uniform('notes'),
                  });
                  setUpdateOpen(true);
                  close();
                }}
                disabled={
                  !selectedRows.length ||
                  anyLoading ||
                  !selectedRows.every(r => r.status === 'DRAFT')
                }
              >
                Mass Update
              </button>
              <button
                className='w-full text-left px-3 py-1.5 rounded hover:bg-slate-50 dark:hover:bg-slate-700/60 text-[13px] disabled:opacity-50 disabled:cursor-not-allowed'
                onClick={async () => {
                  const targets = selectedRows.filter(
                    r => r.status === 'DRAFT',
                  );
                  if (!targets.length)
                    return Swal.fire(
                      'Info',
                      'Tidak ada DRAFT dipilih.',
                      'info',
                    );
                  if (targets.length === 1) {
                    close();
                    return doSubmit(targets[0]);
                  }
                  const { isConfirmed } = await Swal.fire({
                    title: 'Submit Selected',
                    text: `Submit ${targets.length} request?`,
                    icon: 'question',
                    showCancelButton: true,
                  });
                  if (!isConfirmed) return;
                  try {
                    const res = await bulkSubmitMutation.mutateAsync(
                      targets.map(x => ({ id: x.id })),
                    );
                    const okCount = res.successful?.length || 0;
                    const errCount = res.failed?.length || 0;
                    Swal.fire(
                      'Submitted',
                      `Berhasil: ${okCount}${
                        errCount ? ` • Gagal: ${errCount}` : ''
                      }`,
                      'success',
                    );
                  } catch (caught) {
                    return await showError(
                      'Gagal bulk submit.',
                      '[bulkSubmit] error',
                      caught,
                    );
                  }
                  const ids = targets.map(x => x.id);
                  setRows(prev =>
                    prev.map(r =>
                      ids.includes(r.id)
                        ? {
                            ...r,
                            status: 'SUBMITTED',
                            updated_date: nowIso(),
                            status_history: ensureHistory(r.status_history, [
                              buildStatusEntry(
                                'DRAFT',
                                'SUBMITTED',
                                'Submitted',
                              ),
                            ]),
                          }
                        : r,
                    ),
                  );
                  clearSelection();
                  close();
                }}
                disabled={!selectedRows.some(r => r.status === 'DRAFT')}
              >
                Submit Selected
              </button>
            </>
          )}
        </Dropdown>

        {/* Review operations */}
        <Dropdown label='Review' className=''>
          {({ close }) => (
            <>
              <button
                className='w-full text-left px-3 py-1.5 rounded hover:bg-slate-50 dark:hover:bg-slate-700/60 text-[13px] disabled:opacity-50 disabled:cursor-not-allowed'
                onClick={() => {
                  const pending = selectedRows.filter(
                    r => r.status === 'SUBMITTED',
                  );
                  if (!pending.length)
                    return Swal.fire(
                      'Info',
                      'Tidak ada SUBMITTED dipilih.',
                      'info',
                    );
                  if (pending.length === 1) {
                    openApprove(pending[0]);
                    return close();
                  }
                  // Open bulk approve modal for multi-selection
                  const minRequested = Math.max(
                    1,
                    Math.min(...pending.map(p => p.quantity_requested || 1)),
                  );
                  setBulkApproveForm({
                    quantity_approved: minRequested,
                    generate_now: true,
                    chunk_size: 100,
                    effective_from: null,
                    effective_to: null,
                  });
                  setBulkApproveOpen(true);
                  close();
                }}
                disabled={!selectedRows.some(r => r.status === 'SUBMITTED')}
              >
                Approve
              </button>
              <button
                className='w-full text-left px-3 py-1.5 rounded hover:bg-slate-50 dark:hover:bg-slate-700/60 text-[13px] disabled:opacity-50 disabled:cursor-not-allowed'
                onClick={() => {
                  const pending = selectedRows.filter(
                    r => r.status === 'SUBMITTED',
                  );
                  if (!pending.length)
                    return Swal.fire(
                      'Info',
                      'Tidak ada SUBMITTED dipilih.',
                      'info',
                    );
                  if (pending.length === 1) {
                    openReject(pending[0]);
                    return close();
                  }
                  Swal.fire(
                    'Info',
                    'Reject massal memerlukan alasan, gunakan Reject per item.',
                    'info',
                  );
                }}
                disabled={!selectedRows.some(r => r.status === 'SUBMITTED')}
              >
                Reject
              </button>
            </>
          )}
        </Dropdown>

        <button
          className='btn btn-outline-success btn-sm'
          onClick={async () => {
            const ready = selectedRows.filter(
              r => r.status === 'APPROVED' && rangesCount(r) === 0,
            );
            if (!ready.length)
              return Swal.fire(
                'Info',
                'Pilih APPROVED yang belum memiliki ranges.',
                'info',
              );
            if (ready.length > 1) {
              setBulkGenerateForm({ chunk_size: 100 });
              setBulkGenerateOpen(true);
              return;
            }
            openSingleGenerateModal(ready[0]);
          }}
          disabled={
            !selectedRows.some(
              r => r.status === 'APPROVED' && rangesCount(r) === 0,
            )
          }
        >
          Generate Ranges
        </button>

        <div className='h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1' />

        {/* Deletion */}
        <Dropdown label='Delete'>
          {({ close }) => (
            <>
              <button
                className='w-full text-left px-3 py-1.5 rounded hover:bg-slate-50 dark:hover:bg-slate-700/60 text-[13px] disabled:opacity-50 disabled:cursor-not-allowed'
                onClick={() => {
                  close();
                  restoreSelected();
                }}
                disabled={!selectedRows.some(r => r.is_deleted)}
              >
                Restore
              </button>
              <button
                className='w-full text-left px-3 py-1.5 rounded hover:bg-slate-50 dark:hover:bg-slate-700/60 text-[13px] disabled:opacity-50 disabled:cursor-not-allowed'
                onClick={() => {
                  close();
                  removeSelected();
                }}
                disabled={
                  !selectedRows.length || !selectedRows.some(r => !r.is_deleted)
                }
              >
                Soft Delete
              </button>
              <button
                className='w-full text-left px-3 py-1.5 rounded hover:bg-slate-50 dark:hover:bg-slate-700/60 text-[13px] disabled:opacity-50 disabled:cursor-not-allowed'
                onClick={() => {
                  close();
                  hardDeleteSelected();
                }}
                disabled={!selectedRows.some(r => r.is_deleted)}
              >
                Hard Delete
              </button>
            </>
          )}
        </Dropdown>

        <div className='h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1' />

        {/* Export / Import */}
        <Dropdown label='Export' className=''>
          {({ close }) => (
            <>
              <button
                className='w-full text-left px-3 py-1.5 rounded hover:bg-slate-50 dark:hover:bg-slate-700/60 text-[13px]'
                onClick={() => {
                  downloadCSV();
                  close();
                }}
              >
                Download CSV
              </button>
              <button
                className='w-full text-left px-3 py-1.5 rounded hover:bg-slate-50 dark:hover:bg-slate-700/60 text-[13px]'
                onClick={() => {
                  handlePrint();
                  close();
                }}
              >
                Print
              </button>
              <div className='h-px bg-slate-200 dark:bg-slate-700 my-1' />
              <button
                className='w-full text-left px-3 py-1.5 rounded hover:bg-slate-50 dark:hover:bg-slate-700/60 text-[13px] disabled:opacity-50 disabled:cursor-not-allowed'
                onClick={async () => {
                  if (!selectedRows.length) return;
                  try {
                    const ids = selectedRows.map(r => r.id);
                    const blob = await exportXmlMutation.mutateAsync({ ids });
                    const name = `serial_requests_selected_${
                      selectedRows.length
                    }_${new Date().toISOString().slice(0, 10)}.xml`;
                    downloadBlob(blob, name);
                  } catch (caught) {
                    await showError(
                      'Gagal export XML.',
                      '[exportXml] error',
                      caught,
                    );
                  }
                  close();
                }}
                disabled={!selectedRows.length}
              >
                Export XML
              </button>
            </>
          )}
        </Dropdown>
        <button
          className='btn btn-outline-success btn-sm'
          onClick={() => importInputRef.current?.click()}
        >
          Import
        </button>
        <input
          ref={importInputRef}
          type='file'
          accept='.csv,.xml,.xlsx,.xls'
          className='hidden'
          onChange={async e => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
              const res = await importMutation.mutateAsync(file);
              await refetch();
              const ok = res.successful?.length || 0;
              const err = res.failed?.length || 0;
              Swal.fire(
                'Import Selesai',
                `Berhasil: ${ok}${err ? ` • Gagal: ${err}` : ''}`,
                'success',
              );
            } catch (caught) {
              await showError('Gagal import.', '[import] error', caught);
            } finally {
              e.currentTarget.value = '';
            }
          }}
        />

        <div className='ml-auto text-xs text-slate-500 dark:text-slate-400'>
          {selectedIds.size > 0 && <span>{selectedIds.size} selected</span>}
        </div>
      </div>
    </div>
  );

  // Note: table skeleton is handled by RenderDataTableTaxation via its isLoading prop

  /* ========= Table ========= */
  const badge = (st: SerialRequestStatus) => {
    const cls =
      st === 'DRAFT'
        ? 'bg-amber-100 text-amber-800'
        : st === 'SUBMITTED'
          ? 'bg-blue-100 text-blue-800'
          : st === 'APPROVED'
            ? 'bg-emerald-100 text-emerald-800'
            : st === 'REJECTED'
              ? 'bg-rose-100 text-rose-800'
              : 'bg-slate-100 text-slate-800';
    return (
      <span
        className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${cls}`}
      >
        {st}
      </span>
    );
  };

  type Row = SerialRequestEntity & { [k: string]: unknown };
  const cols = [
    {
      accessor: 'select',
      title: '',
      width: 36,
      render: (row: Row) => (
        <input
          type='checkbox'
          checked={selectedIds.has(row.id as string)}
          onChange={() => toggleSelect(row.id as string)}
        />
      ),
    },
    {
      accessor: 'request_code',
      title: 'Request Code',
      render: (row: Row) => (
        <span
          className='font-medium text-slate-700 dark:text-slate-200'
          style={{ minWidth: 150, display: 'inline-block' }}
        >
          {row.request_code as string}
        </span>
      ),
    },
    {
      accessor: 'request_date',
      title: 'Request Date',
      render: (row: Row) => (
        <span style={{ minWidth: 110, display: 'inline-block' }}>
          {row.request_date as string}
        </span>
      ),
    },
    {
      accessor: 'year',
      title: 'Year',
      render: (row: Row) => (
        <span style={{ minWidth: 70, display: 'inline-block' }}>
          {String(row.year)}
        </span>
      ),
    },
    {
      accessor: 'quantity_requested',
      title: 'Qty',
      render: (row: Row) => (
        <span
          className='text-right block font-medium'
          style={{ minWidth: 90, display: 'inline-block' }}
        >
          {fmtNum(row.quantity_requested as number)}
        </span>
      ),
    },
    {
      accessor: 'quantity_approved',
      title: 'Approved',
      render: (row: Row) => (
        <span
          className='text-right block'
          style={{ minWidth: 90, display: 'inline-block' }}
        >
          {fmtNum((row.quantity_approved as number) || 0)}
        </span>
      ),
    },
    {
      accessor: 'status',
      title: 'Status',
      render: (row: Row) =>
        (() => {
          const id = row.id as string;
          const generating = pendingGenerateIds.has(id);
          return (
            <span style={{ minWidth: 140, display: 'inline-block' }}>
              {generating ? (
                <span className='inline-flex items-center gap-2'>
                  <span className='inline-flex items-center justify-center !p-0.5'>
                    <Spinner size={12} />
                  </span>
                  <span className='text-xs font-medium text-amber-600'>
                    Generating...
                  </span>
                </span>
              ) : (
                badge(row.status as SerialRequestStatus)
              )}
            </span>
          );
        })(),
    },
    {
      accessor: 'deleted',
      title: 'Deleted',
      render: (row: Row) => (
        <span
          className={`text-xs font-medium px-2 py-0.5 rounded ${
            row.is_deleted
              ? 'bg-rose-100 text-rose-700'
              : 'bg-emerald-100 text-emerald-700'
          }`}
          style={{ minWidth: 70, display: 'inline-block', textAlign: 'center' }}
        >
          {row.is_deleted ? 'YES' : 'NO'}
        </span>
      ),
    },
    {
      accessor: 'ranges_count',
      title: '#Ranges',
      render: (row: Row) => (
        <span
          className='text-right block'
          style={{ minWidth: 90, display: 'inline-block' }}
        >
          {fmtNum(rangesCount(row))}
        </span>
      ),
    },
    {
      accessor: 'notes',
      title: 'Notes',
      render: (row: Row) => (
        <span
          title={(row.notes as string) || ''}
          className='text-slate-700'
          style={{ minWidth: 200, display: 'inline-block' }}
        >
          {(row.notes as string) || '—'}
        </span>
      ),
    },
    {
      accessor: 'actions',
      title: 'Actions',
      render: (row: Row) => {
        const r = row as SerialRequestEntity;
        return (
          <div className='flex items-center gap-1'>
            {/* View detail (disabled if deleted) */}
            {r.is_deleted ? (
              <span
                title='Cannot view deleted item'
                className='inline-flex items-center justify-center !p-1.5 opacity-50 cursor-not-allowed'
                aria-disabled='true'
              >
                <IconEye className='h-4.5 w-4.5 text-slate-400' />
              </span>
            ) : (
              <a
                href={`/taxation/vat/output_invoice/serial_request/${r.id}`}
                title='View Detail'
                aria-label={`View detail ${r.request_code}`}
                className='inline-flex items-center justify-center rounded hover:bg-slate-50 dark:hover:bg-slate-700/60 !p-1.5'
              >
                <IconEye className='h-4.5 w-4.5 text-slate-600' />
              </a>
            )}
            {r.status === 'DRAFT' && (
              <IconBtn
                title='Submit'
                onClick={() => doSubmit(r)}
                className='!p-1.5'
              >
                <IconChecks className='h-4.5 w-4.5 text-blue-600' />
              </IconBtn>
            )}
            {r.status === 'SUBMITTED' && (
              <>
                <IconBtn
                  title='Approve'
                  onClick={() => openApprove(r)}
                  className='!p-1.5'
                >
                  <IconChecks className='h-4.5 w-4.5 text-emerald-600' />
                </IconBtn>
                <IconBtn
                  title='Reject'
                  onClick={() => openReject(r)}
                  className='!p-1.5'
                >
                  <IconTrashLines className='h-4.5 w-4.5 text-rose-600' />
                </IconBtn>
              </>
            )}
            {(r.status === 'DRAFT' || r.status === 'SUBMITTED') && (
              <IconBtn
                title='Cancel'
                onClick={() => openCancel(r)}
                className='!p-1.5'
              >
                <IconX className='h-4.5 w-4.5 text-slate-500' />
              </IconBtn>
            )}
            {r.status === 'APPROVED' &&
              !!r.quantity_approved &&
              rangesCount(r) === 0 &&
              (pendingGenerateIds.has(r.id) ? (
                <span
                  title='Generating ranges'
                  className='inline-flex items-center justify-center !p-1.5'
                >
                  <Spinner size={16} />
                </span>
              ) : (
                <IconBtn
                  title='Generate Ranges'
                  onClick={() => openSingleGenerateModal(r)}
                  className='!p-1.5'
                >
                  <IconChecks className='h-4.5 w-4.5 text-emerald-600' />
                </IconBtn>
              ))}
          </div>
        );
      },
    },
  ];

  /* ========= Modals ========= */
  // Preview modal removed; detail handled by dedicated page route

  const CreateM = (
    <CreateModal
      open={createOpen}
      onClose={() => setCreateOpen(false)}
      form={createForm}
      setForm={setCreateForm}
      onSubmit={submitCreate}
    />
  );

  const SubmitM = (
    <SubmitModal
      open={submitOpen}
      onClose={() => setSubmitOpen(false)}
      onConfirm={submitConfirm}
      target={submitTarget || undefined}
    />
  );

  const ApproveM = (
    <ApproveModal
      open={approveOpen}
      onClose={() => setApproveOpen(false)}
      form={approveForm}
      setForm={setApproveForm}
      request={rows.find(r => r.id === approveForm.id)}
      onConfirm={approveConfirm}
    />
  );

  const RejectM = (
    <RejectModal
      open={rejectOpen}
      onClose={() => setRejectOpen(false)}
      form={rejectForm}
      setForm={setRejectForm}
      onConfirm={rejectConfirm}
    />
  );

  const CancelM = (
    <CancelModal
      open={cancelOpen}
      onClose={() => setCancelOpen(false)}
      form={cancelForm}
      setForm={setCancelForm}
      onConfirm={cancelConfirm}
    />
  );

  // Bulk create
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState<string>(
    `# Format: request_date(YYYY-MM-DD),year,qty,strategy(optional: AUTO_GENERATE|EXTERNAL_SYNC),notes\n${ymd(
      new Date(),
    )},${new Date().getFullYear()},100,AUTO_GENERATE,Stok awal`,
  );
  // replaced by inline parser + mutation in BulkModal
  const BulkM = (
    <BulkModal
      open={bulkOpen}
      onClose={() => setBulkOpen(false)}
      text={bulkText}
      setText={setBulkText}
      onSubmit={async () => {
        // parse text into SerialRequestForm[]
        const lines = bulkText
          .split(/\r?\n/)
          .map(l => l.trim())
          .filter(l => l && !l.startsWith('#'));
        const forms: SerialRequestForm[] = [];
        for (const line of lines) {
          let parts = line.split(',');
          if (parts.length < 3) parts = line.split('\t');
          const [d, y, qtyStr, strategyMaybe, ...noteParts] = parts.map(s =>
            s.trim(),
          );
          if (!d || !y || !qtyStr) continue;
          const qty = Number(qtyStr);
          const year = Number(y);
          const strategy =
            strategyMaybe === 'EXTERNAL_SYNC'
              ? 'EXTERNAL_SYNC'
              : 'AUTO_GENERATE';
          const notes = (noteParts || []).join(',') || null;
          forms.push({
            request_code: '',
            request_date: d,
            year,
            quantity_requested: qty,
            strategy,
            status: 'DRAFT',
            notes,
          } as SerialRequestForm);
        }
        if (!forms.length) {
          return Swal.fire('Info', 'Tidak ada baris valid.', 'info');
        }
        try {
          const res = await bulkCreateMutation.mutateAsync(forms);
          await refetch();
          setBulkOpen(false);
          Swal.fire(
            'Created',
            `${res.successful.length} request dibuat.`,
            'success',
          );
        } catch (caught) {
          await showError('Gagal bulk create.', '[bulkCreate] error', caught);
        }
      }}
    />
  );

  // Mass update
  const UpdateM = (
    <UpdateModal
      open={updateOpen}
      onClose={() => setUpdateOpen(false)}
      form={updatePayload}
      setForm={setUpdatePayload}
      onSubmit={applyMassUpdate}
      disabled={
        !selectedRows.length || !selectedRows.every(r => r.status === 'DRAFT')
      }
      selectedCount={selectedRows.length}
    />
  );

  // ========= Bulk Approve =========
  const [bulkApproveOpen, setBulkApproveOpen] = useState(false);
  const [bulkApproveForm, setBulkApproveForm] = useState<{
    quantity_approved: number;
    generate_now: boolean;
    chunk_size: number | null;
    effective_from?: string | null;
    effective_to?: string | null;
  }>({ quantity_approved: 1, generate_now: true, chunk_size: 100 });
  // Bulk generate modal state (used when multiple APPROVED rows selected)
  const [bulkGenerateOpen, setBulkGenerateOpen] = useState(false);
  const [bulkGenerateForm, setBulkGenerateForm] = useState<{
    chunk_size: number | null;
    effective_from?: string | null;
    effective_to?: string | null;
  }>({ chunk_size: 100 });
  const confirmBulkApprove = async (opts?: {
    chunk_size?: number | null;
    effective_from?: string | null;
    effective_to?: string | null;
  }) => {
    const pending = selectedRows.filter(r => r.status === 'SUBMITTED');
    if (!pending.length) {
      setBulkApproveOpen(false);
      return void Swal.fire('Info', 'Tidak ada SUBMITTED dipilih.', 'info');
    }
    Swal.fire({
      title: 'Processing approvals...',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
      showConfirmButton: false,
    });

    let okApprove = 0;
    let errApprove = 0;
    let okGen = 0;
    let errGen = 0;
    const genOkIds: string[] = [];
    const genFailedIds: string[] = [];

    for (const it of pending) {
      const qa = Math.max(
        1,
        Math.min(bulkApproveForm.quantity_approved, it.quantity_requested),
      );
      try {
        await approveMutation.mutateAsync({
          id: it.id,
          quantity_approved: qa,
          generate_now: false,
          chunk_size: undefined,
        });
        okApprove++;
        if (bulkApproveForm.generate_now) {
          try {
            const payload = opts ?? {
              chunk_size: bulkApproveForm.chunk_size ?? undefined,
              effective_from:
                bulkApproveForm.effective_from ??
                bulkGenerateForm.effective_from ??
                undefined,
              effective_to:
                bulkApproveForm.effective_to ??
                bulkGenerateForm.effective_to ??
                undefined,
            };
            const out = await performGenerateForId(it.id, payload);
            if (out.success) {
              okGen++;
              genOkIds.push(it.id);
            } else {
              errGen++;
              genFailedIds.push(it.id);
            }
          } catch {
            errGen++;
            genFailedIds.push(it.id);
          }
        }
      } catch (caught) {
        errApprove++;
        try {
          const logger = (await import('@/lib/logger')).default;
          logger(
            { id: it.id, error: caught },
            '[confirmBulkApprove] approve error',
          );
        } catch (e) {
          // eslint-disable-next-line no-console
          console.debug('[confirmBulkApprove] logger import failed', e);
        }
      }
    }

    const refreshResult = genOkIds.length
      ? await refreshMany(genOkIds)
      : { ok: [] as string[], failed: [] as string[] };
    await refetch();
    Swal.close();
    setBulkApproveOpen(false);

    const msg = `Approved OK: ${okApprove}${
      errApprove ? ` • Failed: ${errApprove}` : ''
    }`;
    const genMsg = bulkApproveForm.generate_now
      ? ` • Generated OK: ${okGen}${errGen ? ` • Gen Failed: ${errGen}` : ''}`
      : '';

    const htmlParts: string[] = [];
    htmlParts.push(`<div>${escapeHtml(msg + genMsg)}</div>`);
    if (genFailedIds.length)
      htmlParts.push(
        `<div class='mt-2 text-xs'>Generation failed for IDs: <pre>${escapeHtml(
          genFailedIds.join(', '),
        )}</pre></div>`,
      );
    if (
      (genOkIds.length && refreshResult.failed.length) ||
      (!genOkIds.length && genFailedIds.length)
    ) {
      htmlParts.push(
        `<div class='mt-2 text-xs'>Some generated items could not be refreshed in the UI. You can retry refresh from the details or click Refresh now.</div>`,
      );
    }

    const { isConfirmed } = await Swal.fire({
      title: errApprove || errGen ? 'Done (Partial)' : 'Done',
      html: htmlParts.join(''),
      icon: errApprove || errGen ? 'warning' : 'success',
      showCancelButton: !!refreshResult.failed.length,
      confirmButtonText: 'OK',
      cancelButtonText: 'Refresh now',
    });

    if (!isConfirmed && refreshResult.failed.length) {
      const r2 = await refreshMany(refreshResult.failed);
      await refetch();
      Swal.fire(
        'Refreshed',
        `Refreshed OK: ${r2.ok.length} • Failed: ${r2.failed.length}`,
        r2.failed.length ? 'warning' : 'success',
      );
    }
  };

  // Small wrapper for the existing ApproveBulkModal (rendered when setBulkApproveOpen true)
  const ApproveBulkM = (
    <ApproveBulkModal
      open={bulkApproveOpen}
      onClose={() => setBulkApproveOpen(false)}
      form={bulkApproveForm}
      setForm={setBulkApproveForm}
      onConfirm={confirmBulkApprove}
      selectedCount={selectedRows.filter(r => r.status === 'SUBMITTED').length}
    />
  );

  const confirmBulkGenerate = async (opts?: {
    chunk_size?: number | null;
    effective_from?: string | null;
    effective_to?: string | null;
  }) => {
    const ready = selectedRows.filter(
      r => r.status === 'APPROVED' && rangesCount(r) === 0,
    );
    if (!ready.length) {
      setBulkGenerateOpen(false);
      return void Swal.fire(
        'Info',
        'Tidak ada APPROVED tanpa ranges dipilih.',
        'info',
      );
    }
    Swal.fire({
      title: 'Processing generation...',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
      showConfirmButton: false,
    });

    let ok = 0;
    let failed = 0;
    const genOkIds: string[] = [];
    const genFailedIds: string[] = [];

    for (const it of ready) {
      try {
        const payload = opts ?? {
          chunk_size: bulkGenerateForm.chunk_size ?? undefined,
          effective_from: bulkGenerateForm.effective_from ?? undefined,
          effective_to: bulkGenerateForm.effective_to ?? undefined,
        };
        const out = await performGenerateForId(it.id, payload);
        if (out.success) {
          ok++;
          genOkIds.push(it.id);
        } else {
          failed++;
          genFailedIds.push(it.id);
        }
      } catch {
        failed++;
        genFailedIds.push(it.id);
      }
    }

    const refreshResult = genOkIds.length
      ? await refreshMany(genOkIds)
      : { ok: [] as string[], failed: [] as string[] };
    await refetch();
    Swal.close();
    setBulkGenerateOpen(false);

    const title = failed ? 'Done (Partial)' : 'Done';
    const htmlParts: string[] = [];
    htmlParts.push(
      `<div>Berhasil: ${ok}${failed ? ` • Gagal: ${failed}` : ''}</div>`,
    );
    if (genFailedIds.length)
      htmlParts.push(
        `<div class='mt-2 text-xs'>Generation failed for IDs: <pre>${escapeHtml(
          genFailedIds.join(', '),
        )}</pre></div>`,
      );
    if (refreshResult.failed.length)
      htmlParts.push(
        `<div class='mt-2 text-xs'>Refresh failed for: <pre>${escapeHtml(
          refreshResult.failed.join(', '),
        )}</pre></div>`,
      );

    const { isConfirmed } = await Swal.fire({
      title,
      html: htmlParts.join(''),
      icon: failed ? 'warning' : 'success',
      showCancelButton: !!refreshResult.failed.length,
      confirmButtonText: 'OK',
      cancelButtonText: 'Refresh now',
    });

    if (!isConfirmed && refreshResult.failed.length) {
      const r2 = await refreshMany(refreshResult.failed);
      await refetch();
      Swal.fire(
        'Refreshed',
        `Refreshed OK: ${r2.ok.length} • Failed: ${r2.failed.length}`,
        r2.failed.length ? 'warning' : 'success',
      );
    }
  };

  const GenerateBulkM = (
    <GenerateRangesBulkModal
      open={bulkGenerateOpen}
      onClose={() => setBulkGenerateOpen(false)}
      form={bulkGenerateForm}
      setForm={setBulkGenerateForm}
      onConfirm={confirmBulkGenerate}
      selectedCount={
        selectedRows.filter(
          r => r.status === 'APPROVED' && rangesCount(r) === 0,
        ).length
      }
    />
  );

  const SingleGenerateM = (
    <GenerateRangesModal
      open={singleGenerateOpen}
      onClose={() => setSingleGenerateOpen(false)}
      form={singleGenerateForm}
      setForm={setSingleGenerateForm}
      onConfirm={confirmSingleGenerate}
      target={singleGenerateTarget}
    />
  );

  /* ========= Render ========= */
  return (
    <div className='space-y-6'>
      <div className='space-y-1'>
        <h1 className='text-xl font-semibold'>Serial Number Requests</h1>
        <p className='text-sm text-slate-600'>
          Ajukan & kelola permintaan nomor seri faktur pajak keluaran. Kirim
          DRAFT menjadi SUBMITTED, lalu APPROVE/REJECT/CANCEL. Saat APPROVED,
          Anda dapat langsung{' '}
          <span className='font-semibold'>generate ranges</span>
          (offline) sesuai kebutuhan. Tidak ada dimensi taxpayer atau branch.
        </p>
      </div>

      {Filters}
      {TopActions}

      <div ref={printRef}>
        <RenderDataTableTaxation<Row>
          title='Serial Requests'
          data={filtered as Row[]}
          columns={cols}
          isLoading={isLoading}
          toolbarButtons={[{ key: 'create', show: false }]}
          sectionOrder={['columns', 'search']}
          primaryKeyField='id'
        />
      </div>

      {CreateM}
      {SubmitM}
      {ApproveM}
      {RejectM}
      {CancelM}
      {BulkM}
      {UpdateM}
      {ApproveBulkM}
      {GenerateBulkM}
      {SingleGenerateM}
    </div>
  );
};

export default ComponentVatSerialRequest;
