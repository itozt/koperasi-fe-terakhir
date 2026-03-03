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

import { useGetAllPurchaseOrder } from '@/hooks/purchasing/purchase_order/useGetAllPurchaseOrder';
import { useCreatePurchaseOrder } from '@/hooks/purchasing/purchase_order/useCreatePurchaseOrder';
import { useUpdatePurchaseOrder } from '@/hooks/purchasing/purchase_order/useUpdatePurchaseOrder';
import { useHardDeletePurchaseOrder } from '@/hooks/purchasing/purchase_order/useHardDeletePurchaseOrder';
import { useGenerateCSVPurchaseOrder } from '@/hooks/purchasing/purchase_order/useGenerateCSVPurchaseOrder';
import { useGetAllSupplier } from '@/hooks/purchasing/supplier/useGetAllSupplier';
import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';

import {
  getCanCreateAllByRouter,
  getCanDeleteAllByRouter,
  getCanUpdateAllByRouter,
} from '@/constant/access_helper';
import {
  PurchaseOrderProperty,
  PurchaseOrderDetailProperty,
  purchaseOrderInitialState,
  purchaseOrderDetailInitialState,
  orderStatus as orderStatusOptions,
  deliveryStatus as deliveryStatusOptions,
  paymentStatus as paymentStatusOptions,
} from '@/helpers/utils/purchasing/purchase_order';
import { SupplierProperty } from '@/helpers/utils/purchasing/supplier';

/* ------------------------------------------------------------------ */
/*  helpers                                                           */
/* ------------------------------------------------------------------ */

const UI_SEARCH_KEY = 'koperasi.ui.purchaseOrder.searchKey.v1';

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

function toNumber(v: string): number {
  const n = Number(String(v ?? '').replace(/,/g, '').trim());
  return Number.isFinite(n) ? n : 0;
}

function matchQuery(
  row: PurchaseOrderProperty,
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
        'supplier_pkid',
        'purchase_request_pkid',
        'status',
        'delivery_status',
        'payment_status',
        'description',
      ];
  return keys.some((k) =>
    toText((row as Record<string, unknown>)[k]).toLowerCase().includes(q),
  );
}

/* ------------------------------------------------------------------ */
/*  component                                                         */
/* ------------------------------------------------------------------ */

const ComponentsPurchasingOrder = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  /* ---- backend hooks (PRESERVED) ---- */
  const { data: listData, isLoading } = useGetAllPurchaseOrder(1, 9999, '');
  const { data: supplierData } = useGetAllSupplier(1, 9999, '');
  const { mutateAsync: createPurchaseOrder } = useCreatePurchaseOrder();
  const { mutateAsync: updatePurchaseOrder } = useUpdatePurchaseOrder();
  const { mutateAsync: hardDeletePurchaseOrder } =
    useHardDeletePurchaseOrder();
  const { generateCSV } = useGenerateCSVPurchaseOrder();

  /* ---- RBAC (PRESERVED) ---- */
  const canCreate = getCanCreateAllByRouter('Purchase Order');
  const canUpdate = getCanUpdateAllByRouter('Purchase Order');
  const canDelete = getCanDeleteAllByRouter('Purchase Order');

  /* ---- search / filter ---- */
  const [query, setQuery] = useState('');
  const [searchKey, setSearchKey] = useState(() =>
    loadString(UI_SEARCH_KEY, ''),
  );

  /* ---- modal & selection state ---- */
  const [selected, setSelected] =
    useState<PurchaseOrderProperty | null>(null);
  const [openDetail, setOpenDetail] = useState(false);
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);

  /* ---- draft form ---- */
  const [draft, setDraft] = useState<PurchaseOrderProperty>({
    ...purchaseOrderInitialState,
  });

  /* ---- data processing ---- */
  const rows: PurchaseOrderProperty[] = useMemo(
    () => listData?.data ?? [],
    [listData],
  );
  const filtered = useMemo(
    () => rows.filter((r) => matchQuery(r, query, searchKey)),
    [rows, query, searchKey],
  );

  const suppliers: SupplierProperty[] = useMemo(
    () => supplierData?.data ?? [],
    [supplierData],
  );

  const supplierNameById = useMemo(() => {
    const map = new Map<number, string>();
    suppliers.forEach((s) => {
      if (s.pkid !== null) map.set(s.pkid, s.name ?? '');
    });
    return map;
  }, [suppliers]);

  const report = useMemo(() => {
    const total = rows.length;
    const pending = rows.filter(
      (r) => String(r.status).toLowerCase() === 'pending',
    ).length;
    const ordered = rows.filter(
      (r) => String(r.status).toLowerCase() === 'ordered',
    ).length;
    const delivered = rows.filter(
      (r) => String(r.status).toLowerCase() === 'delivered',
    ).length;
    const cancelled = rows.filter(
      (r) => String(r.status).toLowerCase() === 'cancelled',
    ).length;
    return { total, pending, ordered, delivered, cancelled };
  }, [rows]);

  /* ---- column definitions (Source visual layout) ---- */
  const allColumns: Array<TableColumn<PurchaseOrderProperty>> = useMemo(
    () => [
      { key: 'pkid', label: 'ID', className: 'min-w-[90px]' },
      { key: 'code', label: t('code'), className: 'min-w-[160px]' },
      {
        key: 'supplier_pkid',
        label: t('supplier'),
        className: 'min-w-[220px]',
        render: (r) => {
          const name =
            supplierNameById.get(Number(r.supplier_pkid)) ??
            r.supplier?.name;
          return name
            ? `${name} (#${r.supplier_pkid})`
            : String(r.supplier_pkid);
        },
      },
      {
        key: 'purchase_request_pkid',
        label: 'PR PKID',
        className: 'min-w-[120px]',
      },
      {
        key: 'currency_code',
        label: t('currency'),
        className: 'min-w-[120px]',
        render: (r) => toText(r.currency_code),
      },
      {
        key: 'requested_date',
        label: t('requested_date'),
        className: 'min-w-[170px]',
        render: (r) => toText(r.requested_date),
      },
      {
        key: 'order_date',
        label: t('order_date'),
        className: 'min-w-[170px]',
        render: (r) => toText(r.order_date),
      },
      {
        key: 'delivery_date',
        label: t('delivery_date'),
        className: 'min-w-[170px]',
        render: (r) => toText(r.delivery_date),
      },
      {
        key: 'status',
        label: t('status'),
        className: 'min-w-[140px]',
      },
      {
        key: 'delivery_status',
        label: t('delivery_status'),
        className: 'min-w-[160px]',
        render: (r) => toText(r.delivery_status),
      },
      {
        key: 'payment_status',
        label: t('payment_status'),
        className: 'min-w-[160px]',
        render: (r) => toText(r.payment_status),
      },
      {
        key: 'total_amount',
        label: t('total_amount'),
        className: 'min-w-[160px]',
      },
      {
        key: 'discount_percentage',
        label: t('discount') + ' %',
        className: 'min-w-[140px]',
      },
      {
        key: 'discount_amount',
        label: t('discount'),
        className: 'min-w-[160px]',
      },
      {
        key: 'delivery_cost',
        label: t('delivery_cost'),
        className: 'min-w-[150px]',
      },
      {
        key: 'tax',
        label: t('tax'),
        className: 'min-w-[120px]',
      },
      {
        key: 'warranty_claim',
        label: 'Warranty',
        className: 'min-w-[160px]',
      },
      {
        key: 'description',
        label: t('description'),
        className: 'min-w-[260px]',
      },
    ],
    [supplierNameById, t],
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
    queryClient.invalidateQueries({ queryKey: ['listPurchaseOrder'] });
  }, [queryClient]);

  async function onSubmitAdd() {
    try {
      const payload: PurchaseOrderProperty = {
        ...draft,
        pkid: null,
        purchaseOrderDetails: draft.purchaseOrderDetails.filter(
          (d) => d.item_pkid !== null,
        ),
      };
      await createPurchaseOrder(payload);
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
      await updatePurchaseOrder({
        pkid: selected.pkid,
        data: payload as unknown as PurchaseOrderProperty,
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
      await hardDeletePurchaseOrder(selected.pkid);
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
      purchaseOrderDetails: [
        ...p.purchaseOrderDetails,
        { ...purchaseOrderDetailInitialState[0] },
      ],
    }));
  }

  function removeDetailRow(idx: number) {
    setDraft((p) => ({
      ...p,
      purchaseOrderDetails: p.purchaseOrderDetails.filter(
        (_, i) => i !== idx,
      ),
    }));
  }

  function setDetail(
    idx: number,
    field: keyof PurchaseOrderDetailProperty,
    value: unknown,
  ) {
    setDraft((p) => ({
      ...p,
      purchaseOrderDetails: p.purchaseOrderDetails.map((d, i) =>
        i === idx ? { ...d, [field]: value } : d,
      ),
    }));
  }

  /* ---- render ---- */
  return (
    <div className="p-2 md:p-3 space-y-2">
      {/* ===== Report Panel ===== */}
      <ReportPanel
        title={`Laporan ${t('purchase_order')}`}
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
            label: 'Ordered',
            value: report.ordered,
            color: 'var(--subjudul-laporan-purple)',
          },
          {
            label: 'Delivered',
            value: report.delivered,
            color: 'var(--subjudul-laporan-green)',
          },
          {
            label: 'Cancelled',
            value: report.cancelled,
            color: 'var(--subjudul-laporan-red)',
          },
        ]}
      />

      {/* ===== List Panel ===== */}
      <div className="bg-panel border border-stroke rounded-xl p-2.5 space-y-2.5">
        <ListToolbar
          title={`Daftar ${t('purchase_order')}`}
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
                    ...purchaseOrderInitialState,
                    purchaseOrderDetails: [
                      ...purchaseOrderDetailInitialState,
                    ],
                  });
                  setOpenAdd(true);
                }}
              >
                {t('add')} Data
              </button>
              <DownloadDropdown
                filenameBase="pesanan-pembelian"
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
            <div className="text-xs mb-1">{t('supplier')}</div>
            <select
              className="form-control form-control-sm"
              value={draft.supplier_pkid ? String(draft.supplier_pkid) : ''}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  supplier_pkid: toNumber(e.target.value),
                }))
              }
            >
              <option value="">{t('select_supplier')}</option>
              {suppliers.map((s) => (
                <option key={s.pkid} value={String(s.pkid)}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-xs mb-1">PR PKID ({t('optional')})</div>
            <input
              className="form-control form-control-sm"
              inputMode="numeric"
              value={draft.purchase_request_pkid ?? ''}
              onChange={(e) => {
                const v = e.target.value.trim();
                setDraft((p) => ({
                  ...p,
                  purchase_request_pkid: v ? toNumber(v) : null,
                }));
              }}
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
              {t('order_date')} ({t('optional')})
            </div>
            <input
              className="form-control form-control-sm"
              type="date"
              value={String(draft.order_date ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  order_date: e.target.value
                    ? (e.target.value as unknown as Date)
                    : null,
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">
              {t('delivery_date')} ({t('optional')})
            </div>
            <input
              className="form-control form-control-sm"
              type="date"
              value={String(draft.delivery_date ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  delivery_date: e.target.value
                    ? (e.target.value as unknown as Date)
                    : null,
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('status')}</div>
            <select
              className="form-control form-control-sm"
              value={String(draft.status ?? 'Pending')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, status: e.target.value }))
              }
            >
              {orderStatusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-xs mb-1">
              {t('delivery_status')} ({t('optional')})
            </div>
            <select
              className="form-control form-control-sm"
              value={String(draft.delivery_status ?? '')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, delivery_status: e.target.value }))
              }
            >
              <option value="">-</option>
              {deliveryStatusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-xs mb-1">
              {t('payment_status')} ({t('optional')})
            </div>
            <select
              className="form-control form-control-sm"
              value={String(draft.payment_status ?? '')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, payment_status: e.target.value }))
              }
            >
              <option value="">-</option>
              {paymentStatusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-xs mb-1">{t('discount')} %</div>
            <input
              className="form-control form-control-sm"
              inputMode="numeric"
              value={String(draft.discount_percentage ?? 0)}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  discount_percentage: Math.max(0, toNumber(e.target.value)),
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('discount')}</div>
            <input
              className="form-control form-control-sm"
              inputMode="numeric"
              value={String(draft.discount_amount ?? 0)}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  discount_amount: Math.max(0, toNumber(e.target.value)),
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('delivery_cost')}</div>
            <input
              className="form-control form-control-sm"
              inputMode="numeric"
              value={String(draft.delivery_cost ?? 0)}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  delivery_cost: Math.max(0, toNumber(e.target.value)),
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('tax')}</div>
            <input
              className="form-control form-control-sm"
              inputMode="numeric"
              value={String(draft.tax ?? 0)}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  tax: Math.max(0, toNumber(e.target.value)),
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">Warranty</div>
            <input
              className="form-control form-control-sm"
              value={String(draft.warranty_claim ?? '')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, warranty_claim: e.target.value }))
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
          {draft.purchaseOrderDetails.map((item, idx) => (
            <div
              key={idx}
              className="grid grid-cols-12 gap-1 mb-1 items-end"
            >
              <div className="col-span-2">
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
                <div className="text-[10px] mb-0.5">Price</div>
                <input
                  className="form-control form-control-sm"
                  type="number"
                  value={item.price_per_item ?? ''}
                  onChange={(e) =>
                    setDetail(
                      idx,
                      'price_per_item',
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
              <div className="col-span-3">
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
            disabled={!draft.requested_date || !draft.supplier_pkid}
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
            <div className="text-xs mb-1">{t('supplier')}</div>
            <select
              className="form-control form-control-sm"
              value={draft.supplier_pkid ? String(draft.supplier_pkid) : ''}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  supplier_pkid: toNumber(e.target.value),
                }))
              }
            >
              <option value="">{t('select_supplier')}</option>
              {suppliers.map((s) => (
                <option key={s.pkid} value={String(s.pkid)}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-xs mb-1">PR PKID ({t('optional')})</div>
            <input
              className="form-control form-control-sm"
              inputMode="numeric"
              value={draft.purchase_request_pkid ?? ''}
              onChange={(e) => {
                const v = e.target.value.trim();
                setDraft((p) => ({
                  ...p,
                  purchase_request_pkid: v ? toNumber(v) : null,
                }));
              }}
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
              {t('order_date')} ({t('optional')})
            </div>
            <input
              className="form-control form-control-sm"
              type="date"
              value={String(draft.order_date ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  order_date: e.target.value
                    ? (e.target.value as unknown as Date)
                    : null,
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">
              {t('delivery_date')} ({t('optional')})
            </div>
            <input
              className="form-control form-control-sm"
              type="date"
              value={String(draft.delivery_date ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  delivery_date: e.target.value
                    ? (e.target.value as unknown as Date)
                    : null,
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('status')}</div>
            <select
              className="form-control form-control-sm"
              value={String(draft.status ?? 'Pending')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, status: e.target.value }))
              }
            >
              {orderStatusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-xs mb-1">
              {t('delivery_status')} ({t('optional')})
            </div>
            <select
              className="form-control form-control-sm"
              value={String(draft.delivery_status ?? '')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, delivery_status: e.target.value }))
              }
            >
              <option value="">-</option>
              {deliveryStatusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-xs mb-1">
              {t('payment_status')} ({t('optional')})
            </div>
            <select
              className="form-control form-control-sm"
              value={String(draft.payment_status ?? '')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, payment_status: e.target.value }))
              }
            >
              <option value="">-</option>
              {paymentStatusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-xs mb-1">{t('discount')} %</div>
            <input
              className="form-control form-control-sm"
              inputMode="numeric"
              value={String(draft.discount_percentage ?? 0)}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  discount_percentage: Math.max(0, toNumber(e.target.value)),
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('discount')}</div>
            <input
              className="form-control form-control-sm"
              inputMode="numeric"
              value={String(draft.discount_amount ?? 0)}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  discount_amount: Math.max(0, toNumber(e.target.value)),
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('delivery_cost')}</div>
            <input
              className="form-control form-control-sm"
              inputMode="numeric"
              value={String(draft.delivery_cost ?? 0)}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  delivery_cost: Math.max(0, toNumber(e.target.value)),
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('tax')}</div>
            <input
              className="form-control form-control-sm"
              inputMode="numeric"
              value={String(draft.tax ?? 0)}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  tax: Math.max(0, toNumber(e.target.value)),
                }))
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">Warranty</div>
            <input
              className="form-control form-control-sm"
              value={String(draft.warranty_claim ?? '')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, warranty_claim: e.target.value }))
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
              disabled={!draft.requested_date || !draft.supplier_pkid}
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

export default ComponentsPurchasingOrder;
