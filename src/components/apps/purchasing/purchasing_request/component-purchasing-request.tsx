'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import {
  DataTable,
  ListToolbar,
  ReportPanel,
  DetailDataModal,
  DownloadDropdown,
  Modal,
  ConfirmDialog,
} from '@/components/kop-ui';
import type { TableColumn, ControlColumn } from '@/components/kop-ui';

import { useGetAllPurchaseRequest } from '@/hooks/purchasing/purchase_request/useGetAllPurchaseRequest';
import { useCreatePurchaseRequest } from '@/hooks/purchasing/purchase_request/useCreatePurchaseRequest';
import { useUpdatePurchaseRequest } from '@/hooks/purchasing/purchase_request/useUpdatePurchaseRequest';
import { useHardDeletePurchaseRequest } from '@/hooks/purchasing/purchase_request/useHardDeletePurchaseRequest';
import { useGenerateCSVPurchaseRequest } from '@/hooks/purchasing/purchase_request/useGenerateCSVPurchaseRequest';
import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';

import {
  getCanCreateAllByRouter,
  getCanDeleteAllByRouter,
  getCanUpdateAllByRouter,
} from '@/constant/access_helper';
import {
  PurchaseRequestProperty,
  PurchaseRequestDetailProperty,
  purchaseRequestInitialState,
  purchaseRequestDetailInitialState,
  priority as priorityOptions,
  approvalStatus as approvalStatusOptions,
} from '@/helpers/utils/purchasing/purchase_request';

/* ------------------------------------------------------------------ */
/*  helpers                                                           */
/* ------------------------------------------------------------------ */

const UI_SEARCH_KEY = 'koperasi.ui.purchaseRequest.searchKey.v1';

function loadString(key: string, fallback: string) {
  if (typeof window === 'undefined') return fallback;
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function saveString(key: string, value: string) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

function toText(v: unknown) {
  if (v === null || typeof v === 'undefined') return '';
  return String(v);
}

function matchQuery(
  row: PurchaseRequestProperty,
  query: string,
  searchKey: string,
) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const keys = searchKey
    ? [searchKey]
    : [
        'pkid',
        'code',
        'currency_code',
        'approval_status',
        'priority',
        'department',
        'description',
      ];
  return keys.some((k) =>
    toText((row as Record<string, unknown>)[k]).toLowerCase().includes(q),
  );
}

/* ------------------------------------------------------------------ */
/*  component                                                         */
/* ------------------------------------------------------------------ */

const ComponentsPurchasingRequest = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  /* ---- backend hooks (PRESERVED) ---- */
  const { data: listData, isLoading } = useGetAllPurchaseRequest(1, 9999, '');
  const { mutateAsync: createPurchaseRequest } = useCreatePurchaseRequest();
  const { mutateAsync: updatePurchaseRequest } = useUpdatePurchaseRequest();
  const { mutateAsync: hardDeletePurchaseRequest } =
    useHardDeletePurchaseRequest();
  const { generateCSV } = useGenerateCSVPurchaseRequest();

  /* ---- RBAC (PRESERVED) ---- */
  const canCreate = getCanCreateAllByRouter('Purchase Request');
  const canUpdate = getCanUpdateAllByRouter('Purchase Request');
  const canDelete = getCanDeleteAllByRouter('Purchase Request');

  /* ---- search / filter ---- */
  const [query, setQuery] = useState('');
  const [searchKey, setSearchKey] = useState(() =>
    loadString(UI_SEARCH_KEY, ''),
  );

  /* ---- modal & selection state ---- */
  const [selected, setSelected] =
    useState<PurchaseRequestProperty | null>(null);
  const [openDetail, setOpenDetail] = useState(false);
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);

  /* ---- draft form ---- */
  const [draft, setDraft] = useState<PurchaseRequestProperty>({
    ...purchaseRequestInitialState,
  });

  /* ---- data processing ---- */
  const rows: PurchaseRequestProperty[] = useMemo(
    () => listData?.data ?? [],
    [listData],
  );
  const filtered = useMemo(
    () => rows.filter((r) => matchQuery(r, query, searchKey)),
    [rows, query, searchKey],
  );

  const report = useMemo(() => {
    const total = rows.length;
    const pending = rows.filter(
      (r) => String(r.approval_status).toLowerCase() === 'pending',
    ).length;
    const approved = rows.filter(
      (r) => String(r.approval_status).toLowerCase() === 'approved',
    ).length;
    const rejected = rows.filter(
      (r) => String(r.approval_status).toLowerCase() === 'rejected',
    ).length;
    return { total, pending, approved, rejected };
  }, [rows]);

  /* ---- column definitions (Source visual layout) ---- */
  const allColumns: Array<TableColumn<PurchaseRequestProperty>> = useMemo(
    () => [
      { key: 'pkid', label: 'ID', className: 'min-w-[90px]' },
      { key: 'code', label: t('code'), className: 'min-w-[160px]' },
      {
        key: 'currency_code',
        label: t('currency'),
        className: 'min-w-[120px]',
      },
      {
        key: 'requested_date',
        label: t('requested_date'),
        className: 'min-w-[170px]',
        render: (r) => toText(r.requested_date),
      },
      {
        key: 'approval_status',
        label: t('approval_status'),
        className: 'min-w-[160px]',
      },
      {
        key: 'approval_date',
        label: t('approval_date'),
        className: 'min-w-[170px]',
        render: (r) => toText(r.approval_date),
      },
      {
        key: 'required_date',
        label: t('required_date'),
        className: 'min-w-[170px]',
        render: (r) => toText(r.required_date),
      },
      {
        key: 'total_amount',
        label: t('total_amount'),
        className: 'min-w-[160px]',
      },
      {
        key: 'priority',
        label: t('priority'),
        className: 'min-w-[120px]',
      },
      {
        key: 'department',
        label: t('department'),
        className: 'min-w-[180px]',
      },
      {
        key: 'attachment',
        label: t('attachment'),
        className: 'min-w-[220px]',
      },
      {
        key: 'description',
        label: t('description'),
        className: 'min-w-[260px]',
      },
    ],
    [t],
  );

  const controlColumns: ControlColumn[] = useMemo(
    () => allColumns.map((c) => ({ key: c.key, label: c.label })),
    [allColumns],
  );
  const [visibleKeys, setVisibleKeys] = useState<string[]>(() =>
    controlColumns.map((c) => c.key),
  );

  /* ---- export helpers ---- */
  const exportColumns = useMemo(
    () => allColumns.filter((c) => visibleKeys.includes(c.key)),
    [allColumns, visibleKeys],
  );
  const exportHeaders = useMemo(
    () => exportColumns.map((c) => c.label),
    [exportColumns],
  );
  const exportRows = useMemo(
    () =>
      filtered.map((r) =>
        exportColumns.map((c) => {
          return c.render
            ? String(c.render(r) ?? '')
            : (r as Record<string, unknown>)?.[c.key] ?? '';
        }),
      ),
    [filtered, exportColumns],
  );

  /* ---- handlers ---- */
  function onSearchKeyChange(next: string) {
    setSearchKey(next);
    saveString(UI_SEARCH_KEY, next);
  }

  const refetchData = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['listPurchaseRequest'] });
  }, [queryClient]);

  async function onSubmitAdd() {
    try {
      const payload: PurchaseRequestProperty = {
        ...draft,
        pkid: null,
        purchaseRequestDetails: draft.purchaseRequestDetails.filter(
          (d) => d.item_pkid !== null,
        ),
      };
      await createPurchaseRequest(payload);
      setOpenAdd(false);
      refetchData();
      toast.success('Data berhasil ditambahkan.');
    } catch (e: unknown) {
      toast.error(
        `Gagal menambah data: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  }

  async function onSubmitEdit() {
    if (!selected?.pkid) return;
    try {
      const payload = deleteBaseAttributes({
        ...draft,
      } as Record<string, unknown>);
      await updatePurchaseRequest({
        pkid: selected.pkid,
        data: payload as unknown as PurchaseRequestProperty,
      });
      setOpenEdit(false);
      refetchData();
      toast.success('Data berhasil disimpan.');
    } catch (e: unknown) {
      toast.error(
        `Gagal menyimpan data: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  }

  async function onConfirmDelete() {
    if (!selected?.pkid) return;
    try {
      await hardDeletePurchaseRequest(selected.pkid);
      setOpenConfirmDelete(false);
      setOpenDetail(false);
      setOpenEdit(false);
      refetchData();
      toast.success('Data berhasil dihapus.');
    } catch (e: unknown) {
      toast.error(
        `Gagal menghapus data: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  }

  /* ---- detail items helper ---- */
  function addDetailRow() {
    setDraft((p) => ({
      ...p,
      purchaseRequestDetails: [
        ...p.purchaseRequestDetails,
        { ...purchaseRequestDetailInitialState[0] },
      ],
    }));
  }

  function removeDetailRow(idx: number) {
    setDraft((p) => ({
      ...p,
      purchaseRequestDetails: p.purchaseRequestDetails.filter(
        (_, i) => i !== idx,
      ),
    }));
  }

  function setDetail(
    idx: number,
    field: keyof PurchaseRequestDetailProperty,
    value: unknown,
  ) {
    setDraft((p) => ({
      ...p,
      purchaseRequestDetails: p.purchaseRequestDetails.map((d, i) =>
        i === idx ? { ...d, [field]: value } : d,
      ),
    }));
  }

  /* ---- render ---- */
  return (
    <div className="p-2 md:p-3 space-y-2">
      {/* ===== Report Panel ===== */}
      <ReportPanel
        title={`Laporan ${t('purchase_request')}`}
        items={[
          {
            label: t('total'),
            value: report.total,
            color: 'var(--subjudul-laporan-blue)',
          },
          {
            label: t('pending'),
            value: report.pending,
            color: 'var(--subjudul-laporan-orange)',
          },
          {
            label: t('approved'),
            value: report.approved,
            color: 'var(--subjudul-laporan-green)',
          },
          {
            label: 'Rejected',
            value: report.rejected,
            color: 'var(--subjudul-laporan-red)',
          },
        ]}
      />

      {/* ===== List Panel ===== */}
      <div className="bg-panel border border-stroke rounded-xl p-2.5 space-y-2.5">
        <ListToolbar
          title={`Daftar ${t('purchase_request')}`}
          columns={controlColumns}
          visibleKeys={visibleKeys}
          onVisibleKeysChange={setVisibleKeys}
          query={query}
          onQueryChange={setQuery}
          searchKey={searchKey}
          onSearchKeyChange={onSearchKeyChange}
          actions={
            <>
              <button
                type="button"
                className="kop-btn kop-btn-primary"
                disabled={!canCreate}
                onClick={() => {
                  setDraft({
                    ...purchaseRequestInitialState,
                    purchaseRequestDetails: [
                      ...purchaseRequestDetailInitialState,
                    ],
                  });
                  setOpenAdd(true);
                }}
              >
                {t('add')} Data
              </button>
              <DownloadDropdown
                filenameBase="permintaan-pembelian"
                headers={exportHeaders}
                rows={exportRows}
                disabled={filtered.length === 0}
                buttonClassName="kop-btn kop-btn-ghost"
              />
            </>
          }
        />

        {isLoading ? (
          <div className="text-sm text-font-teks-tipis">{t('loading')}</div>
        ) : null}

        <DataTable
          columns={allColumns}
          visibleKeys={visibleKeys}
          rows={filtered}
          getRowId={(r) => r.pkid ?? 0}
          stickyHeader
          maxHeightClassName="max-h-[60vh]"
          pageSize={10}
          pageSizeOptions={[10, 20, 50, 0]}
          onRowClick={(row) => {
            setSelected(row);
            setDraft({ ...row });
            setOpenDetail(true);
          }}
        />
      </div>

      {/* ===== Detail Modal ===== */}
      <DetailDataModal
        open={openDetail}
        title="Detail Data"
        onClose={() => setOpenDetail(false)}
        onEdit={
          canUpdate
            ? () => {
                setOpenDetail(false);
                setOpenEdit(true);
              }
            : undefined
        }
        onDelete={canDelete ? () => setOpenConfirmDelete(true) : undefined}
        widthClassName="max-w-2xl"
        fields={
          selected
            ? allColumns.map((c) => ({
                key: String(c.key),
                label: c.label,
                value: c.render
                  ? c.render(selected)
                  : String(
                      (selected as Record<string, unknown>)?.[c.key] ?? '-',
                    ),
              }))
            : []
        }
      />

      {/* ===== Add Modal ===== */}
      <Modal
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        title={t('add')}
        widthClassName="max-w-2xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div>
            <div className="text-xs mb-1">{t('code')}</div>
            <input
              className="form-control form-control-sm"
              value={String(draft.code ?? '')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, code: e.target.value }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('currency')}</div>
            <input
              className="form-control form-control-sm"
              value={String(draft.currency_code ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  currency_code: e.target.value.toUpperCase(),
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('requested_date')}</div>
            <input
              className="form-control form-control-sm"
              type="date"
              value={String(draft.requested_date ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  requested_date: e.target.value
                    ? (e.target.value as unknown as Date)
                    : null,
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">
              {t('required_date')} ({t('optional')})
            </div>
            <input
              className="form-control form-control-sm"
              type="date"
              value={String(draft.required_date ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  required_date: e.target.value
                    ? (e.target.value as unknown as Date)
                    : null,
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('approval_status')}</div>
            <select
              className="form-control form-control-sm"
              value={String(draft.approval_status ?? 'Pending')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, approval_status: e.target.value }))
              }
            >
              {approvalStatusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-xs mb-1">
              {t('approval_date')} ({t('optional')})
            </div>
            <input
              className="form-control form-control-sm"
              type="date"
              value={String(draft.approval_date ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  approval_date: e.target.value
                    ? (e.target.value as unknown as Date)
                    : null,
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('priority')}</div>
            <select
              className="form-control form-control-sm"
              value={String(draft.priority ?? 'Medium')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, priority: e.target.value }))
              }
            >
              {priorityOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-xs mb-1">
              {t('department')} ({t('optional')})
            </div>
            <input
              className="form-control form-control-sm"
              value={String(draft.department ?? '')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, department: e.target.value }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">
              {t('attachment')} ({t('optional')})
            </div>
            <input
              className="form-control form-control-sm"
              value={String(draft.attachment ?? '')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, attachment: e.target.value }))
              }
            />
          </div>
          <div className="md:col-span-2">
            <div className="text-xs mb-1">
              {t('description')} ({t('optional')})
            </div>
            <textarea
              className="form-control form-control-sm"
              value={String(draft.description ?? '')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, description: e.target.value }))
              }
              rows={3}
            />
          </div>
        </div>

        {/* ---- Item Details ---- */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs font-semibold">Item Details</div>
            <button
              type="button"
              className="kop-btn kop-btn-ghost text-xs px-2 py-1"
              onClick={addDetailRow}
            >
              + {t('add')} Item
            </button>
          </div>
          {draft.purchaseRequestDetails.map((item, idx) => (
            <div
              key={idx}
              className="grid grid-cols-12 gap-1 mb-1 items-end"
            >
              <div className="col-span-3">
                <div className="text-[10px] mb-0.5">Item PKID</div>
                <input
                  className="form-control form-control-sm"
                  type="number"
                  value={item.item_pkid ?? ''}
                  onChange={(e) =>
                    setDetail(
                      idx,
                      'item_pkid',
                      e.target.value ? Number(e.target.value) : null,
                    )
                  }
                />
              </div>
              <div className="col-span-2">
                <div className="text-[10px] mb-0.5">Qty</div>
                <input
                  className="form-control form-control-sm"
                  type="number"
                  value={item.quantity ?? ''}
                  onChange={(e) =>
                    setDetail(
                      idx,
                      'quantity',
                      e.target.value ? Number(e.target.value) : null,
                    )
                  }
                />
              </div>
              <div className="col-span-2">
                <div className="text-[10px] mb-0.5">Unit</div>
                <input
                  className="form-control form-control-sm"
                  value={item.unit ?? ''}
                  onChange={(e) => setDetail(idx, 'unit', e.target.value)}
                />
              </div>
              <div className="col-span-4">
                <div className="text-[10px] mb-0.5">{t('description')}</div>
                <input
                  className="form-control form-control-sm"
                  value={item.description ?? ''}
                  onChange={(e) =>
                    setDetail(idx, 'description', e.target.value)
                  }
                />
              </div>
              <div className="col-span-1 flex justify-center">
                <button
                  type="button"
                  className="text-red-500 hover:text-red-700 text-sm"
                  onClick={() => removeDetailRow(idx)}
                  title="Hapus"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            className="kop-btn kop-btn-ghost"
            onClick={() => setOpenAdd(false)}
          >
            {t('cancel')}
          </button>
          <button
            type="button"
            className="kop-btn kop-btn-primary"
            onClick={onSubmitAdd}
            disabled={!draft.requested_date}
          >
            {t('save')}
          </button>
        </div>
      </Modal>

      {/* ===== Edit Modal ===== */}
      <Modal
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        title={selected ? `${selected.code}` : t('edit')}
        widthClassName="max-w-xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div>
            <div className="text-xs mb-1">{t('code')}</div>
            <input
              className="form-control form-control-sm"
              value={String(draft.code ?? '')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, code: e.target.value }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('currency')}</div>
            <input
              className="form-control form-control-sm"
              value={String(draft.currency_code ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  currency_code: e.target.value.toUpperCase(),
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('requested_date')}</div>
            <input
              className="form-control form-control-sm"
              type="date"
              value={String(draft.requested_date ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  requested_date: e.target.value
                    ? (e.target.value as unknown as Date)
                    : null,
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">
              {t('required_date')} ({t('optional')})
            </div>
            <input
              className="form-control form-control-sm"
              type="date"
              value={String(draft.required_date ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  required_date: e.target.value
                    ? (e.target.value as unknown as Date)
                    : null,
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('approval_status')}</div>
            <select
              className="form-control form-control-sm"
              value={String(draft.approval_status ?? 'Pending')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, approval_status: e.target.value }))
              }
            >
              {approvalStatusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-xs mb-1">
              {t('approval_date')} ({t('optional')})
            </div>
            <input
              className="form-control form-control-sm"
              type="date"
              value={String(draft.approval_date ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  approval_date: e.target.value
                    ? (e.target.value as unknown as Date)
                    : null,
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('priority')}</div>
            <select
              className="form-control form-control-sm"
              value={String(draft.priority ?? 'Medium')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, priority: e.target.value }))
              }
            >
              {priorityOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-xs mb-1">
              {t('department')} ({t('optional')})
            </div>
            <input
              className="form-control form-control-sm"
              value={String(draft.department ?? '')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, department: e.target.value }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">
              {t('attachment')} ({t('optional')})
            </div>
            <input
              className="form-control form-control-sm"
              value={String(draft.attachment ?? '')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, attachment: e.target.value }))
              }
            />
          </div>
          <div className="md:col-span-2">
            <div className="text-xs mb-1">
              {t('description')} ({t('optional')})
            </div>
            <textarea
              className="form-control form-control-sm"
              value={String(draft.description ?? '')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, description: e.target.value }))
              }
              rows={3}
            />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2">
          <button
            type="button"
            className="kop-btn kop-btn-danger"
            onClick={() => setOpenConfirmDelete(true)}
            disabled={!canDelete}
          >
            {t('delete')}
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="kop-btn kop-btn-ghost"
              onClick={() => setOpenEdit(false)}
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              className="kop-btn kop-btn-primary"
              onClick={onSubmitEdit}
              disabled={!draft.requested_date}
            >
              {t('save')}
            </button>
          </div>
        </div>
      </Modal>

      {/* ===== Confirm Delete ===== */}
      <ConfirmDialog
        open={openConfirmDelete}
        title={t('confirm')}
        message={t('confirm_delete')}
        onCancel={() => setOpenConfirmDelete(false)}
        onConfirm={onConfirmDelete}
      />
    </div>
  );
};

export default ComponentsPurchasingRequest;
