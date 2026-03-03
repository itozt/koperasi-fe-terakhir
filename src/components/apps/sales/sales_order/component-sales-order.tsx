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

import { useGetAllSalesOrder } from '@/hooks/sales/sales_order/useGetAllSalesOrder';
import { useCreateSalesOrder } from '@/hooks/sales/sales_order/useCreateSalesOrder';
import { useUpdateSalesOrder } from '@/hooks/sales/sales_order/useUpdateSalesOrder';
import { useHardDeleteSalesOrder } from '@/hooks/sales/sales_order/useHardDeleteSalesOrder';
import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';

import {
  getCanCreateAllByRouter,
  getCanDeleteAllByRouter,
  getCanUpdateAllByRouter,
} from '@/constant/access_helper';
import {
  SalesOrderProperty,
  salesOrderInitialState,
} from '@/helpers/utils/sales/sales';

/* ------------------------------------------------------------------ */
/*  helpers                                                           */
/* ------------------------------------------------------------------ */

const UI_SEARCH_KEY = 'koperasi.ui.pesanan.searchKey.v2';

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

function toDateInputValue(v: unknown) {
  if (!v) return '';
  const s = String(v);
  const m = s.match(/\d{4}-\d{2}-\d{2}/);
  return m ? m[0] : '';
}

function matchQuery(
  row: SalesOrderProperty,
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
        'status',
        'payment_status',
        'delivery_status',
        'customer_pkid',
        'total_amount',
      ];
  return keys.some((k) =>
    toText((row as Record<string, unknown>)[k]).toLowerCase().includes(q),
  );
}

/* ------------------------------------------------------------------ */
/*  component                                                         */
/* ------------------------------------------------------------------ */

const ComponentsSalesOrder = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  /* ---- backend hooks (PRESERVED) ---- */
  const { data: listData, isLoading } = useGetAllSalesOrder(1, 9999, '');
  const { mutateAsync: createSalesOrder } = useCreateSalesOrder();
  const { mutateAsync: updateSalesOrder } = useUpdateSalesOrder();
  const { mutateAsync: hardDeleteSalesOrder } = useHardDeleteSalesOrder();

  /* ---- RBAC (PRESERVED) ---- */
  const canCreate = getCanCreateAllByRouter('Sales Order');
  const canUpdate = getCanUpdateAllByRouter('Sales Order');
  const canDelete = getCanDeleteAllByRouter('Sales Order');

  /* ---- search / filter ---- */
  const [query, setQuery] = useState('');
  const [searchKey, setSearchKey] = useState(() =>
    loadString(UI_SEARCH_KEY, ''),
  );

  /* ---- modal & selection state ---- */
  const [selected, setSelected] = useState<SalesOrderProperty | null>(null);
  const [openDetail, setOpenDetail] = useState(false);
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);

  /* ---- draft form ---- */
  const [draft, setDraft] = useState<SalesOrderProperty>({
    ...salesOrderInitialState,
  });

  /* ---- data processing ---- */
  const rows: SalesOrderProperty[] = useMemo(
    () => listData?.data ?? [],
    [listData],
  );
  const filtered = useMemo(
    () => rows.filter((r) => matchQuery(r, query, searchKey)),
    [rows, query, searchKey],
  );

  const report = useMemo(() => {
    const total = rows.length;
    const totalAmount = rows.reduce(
      (sum, r) => sum + (Number(r.total_amount) || 0),
      0,
    );
    const pending = rows.filter(
      (r) => String(r.status).toLowerCase() === 'pending',
    ).length;
    return { total, totalAmount, pending };
  }, [rows]);

  /* ---- column definitions (Source visual layout) ---- */
  const allColumns: Array<TableColumn<SalesOrderProperty>> = useMemo(
    () => [
      { key: 'pkid', label: 'ID', className: 'min-w-[90px]' },
      { key: 'code', label: 'Code', className: 'min-w-[160px]' },
      {
        key: 'customer_pkid',
        label: 'Customer',
        className: 'min-w-[130px]',
        render: (r) =>
          (r.customer as Record<string, unknown>)?.name ??
          r.customer_pkid ??
          '-',
      },
      {
        key: 'warehouse_pkid',
        label: 'Warehouse',
        className: 'min-w-[140px]',
        render: (r) => r.warehouse_pkid ?? '-',
      },
      {
        key: 'currency_code',
        label: 'Currency',
        className: 'min-w-[120px]',
      },
      {
        key: 'order_date',
        label: 'Order Date',
        className: 'min-w-[160px]',
        render: (r) => toDateInputValue(r.order_date) || '-',
      },
      {
        key: 'delivery_date',
        label: 'Delivery Date',
        className: 'min-w-[160px]',
        render: (r) => toDateInputValue(r.delivery_date) || '-',
      },
      { key: 'status', label: 'Status', className: 'min-w-[140px]' },
      {
        key: 'delivery_status',
        label: 'Delivery Status',
        className: 'min-w-[160px]',
        render: (r) => r.delivery_status ?? '-',
      },
      {
        key: 'payment_status',
        label: 'Payment',
        className: 'min-w-[140px]',
      },
      {
        key: 'total_amount',
        label: 'Total',
        className: 'min-w-[140px]',
        render: (r) => (Number(r.total_amount) || 0).toLocaleString(),
      },
      {
        key: 'description',
        label: 'Description',
        className: 'min-w-[240px]',
        render: (r) => r.description ?? '-',
      },
    ],
    [],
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
          if (c.key === 'customer_pkid')
            return (
              (r.customer as Record<string, unknown>)?.name ??
              r.customer_pkid ??
              ''
            );
          return (r as Record<string, unknown>)?.[c.key] ?? '';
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
    queryClient.invalidateQueries({ queryKey: ['listSalesOrder'] });
  }, [queryClient]);

  async function onSubmitAdd() {
    try {
      const payload = { ...draft } as Record<string, unknown>;
      delete payload.pkid;
      await createSalesOrder(payload as unknown as SalesOrderProperty);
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
      await updateSalesOrder({
        pkid: selected.pkid,
        data: payload as unknown as Partial<SalesOrderProperty>,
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
      await hardDeleteSalesOrder(selected.pkid);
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

  /* ---- form field helper ---- */
  const f = (field: keyof SalesOrderProperty) =>
    String(draft[field] ?? '');

  const set = (
    field: keyof SalesOrderProperty,
    value: string | number | null,
  ) => setDraft((p) => ({ ...p, [field]: value }));

  /* ---- render ---- */
  return (
    <div className="p-2 md:p-3 space-y-2">
      {/* ===== Report Panel ===== */}
      <ReportPanel
        title="Laporan Pesanan Penjualan"
        items={[
          {
            label: t('total'),
            value: report.total,
            color: 'var(--subjudul-laporan-blue)',
          },
          {
            label: 'Pending',
            value: report.pending,
            color: 'var(--subjudul-laporan-orange)',
          },
          {
            label: 'Total Amount',
            value: report.totalAmount.toLocaleString(),
            color: 'var(--subjudul-laporan-green)',
          },
        ]}
      />

      {/* ===== List Panel ===== */}
      <div className="bg-panel border border-stroke rounded-xl p-2.5 space-y-2.5">
        <ListToolbar
          title="Daftar Pesanan Penjualan"
          columns={controlColumns}
          visibleKeys={visibleKeys}
          onVisibleKeysChange={setVisibleKeys}
          query={query}
          onQueryChange={setQuery}
          searchKey={searchKey}
          onSearchKeyChange={onSearchKeyChange}
          actions={
            <>
              {canCreate && (
                <button
                  type="button"
                  className="kop-btn kop-btn-primary"
                  onClick={() => {
                    setDraft({ ...salesOrderInitialState });
                    setOpenAdd(true);
                  }}
                >
                  {t('add')} Data
                </button>
              )}
              <DownloadDropdown
                filenameBase="pesanan-penjualan"
                headers={exportHeaders}
                rows={exportRows}
                disabled={filtered.length === 0}
                buttonClassName="kop-btn kop-btn-ghost"
              />
            </>
          }
        />

        {isLoading ? (
          <div className="text-sm text-font-teks-tipis">
            {t('loading')}
          </div>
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
        title="Detail Pesanan Penjualan"
        onClose={() => setOpenDetail(false)}
        onEdit={
          canUpdate
            ? () => {
                setOpenDetail(false);
                setOpenEdit(true);
              }
            : undefined
        }
        onDelete={
          canDelete ? () => setOpenConfirmDelete(true) : undefined
        }
        widthClassName="max-w-5xl"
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
        widthClassName="max-w-3xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div>
            <div className="text-xs mb-1">Code</div>
            <input
              className="form-control form-control-sm"
              value={f('code')}
              onChange={(e) => set('code', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Currency</div>
            <input
              className="form-control form-control-sm"
              value={f('currency_code')}
              onChange={(e) => set('currency_code', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Order Date</div>
            <input
              type="date"
              className="form-control form-control-sm"
              value={toDateInputValue(draft.order_date)}
              onChange={(e) => set('order_date', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Delivery Date</div>
            <input
              type="date"
              className="form-control form-control-sm"
              value={toDateInputValue(draft.delivery_date)}
              onChange={(e) => set('delivery_date', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Status</div>
            <input
              className="form-control form-control-sm"
              value={f('status')}
              onChange={(e) => set('status', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Payment Status</div>
            <input
              className="form-control form-control-sm"
              value={f('payment_status')}
              onChange={(e) => set('payment_status', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Delivery Status</div>
            <input
              className="form-control form-control-sm"
              value={f('delivery_status')}
              onChange={(e) => set('delivery_status', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Warehouse ID</div>
            <input
              type="number"
              className="form-control form-control-sm"
              value={String(draft.warehouse_pkid ?? '')}
              onChange={(e) =>
                set(
                  'warehouse_pkid',
                  e.target.value ? Number(e.target.value) : null,
                )
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">Description</div>
            <input
              className="form-control form-control-sm"
              value={f('description')}
              onChange={(e) => set('description', e.target.value)}
            />
          </div>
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
            disabled={!draft.code}
          >
            {t('save')}
          </button>
        </div>
      </Modal>

      {/* ===== Edit Modal ===== */}
      <Modal
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        title={
          selected
            ? `${selected.code ?? ''}`
            : t('edit')
        }
        widthClassName="max-w-3xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div>
            <div className="text-xs mb-1">Code</div>
            <input
              className="form-control form-control-sm"
              value={f('code')}
              onChange={(e) => set('code', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Currency</div>
            <input
              className="form-control form-control-sm"
              value={f('currency_code')}
              onChange={(e) => set('currency_code', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Order Date</div>
            <input
              type="date"
              className="form-control form-control-sm"
              value={toDateInputValue(draft.order_date)}
              onChange={(e) => set('order_date', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Delivery Date</div>
            <input
              type="date"
              className="form-control form-control-sm"
              value={toDateInputValue(draft.delivery_date)}
              onChange={(e) => set('delivery_date', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Status</div>
            <input
              className="form-control form-control-sm"
              value={f('status')}
              onChange={(e) => set('status', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Payment Status</div>
            <input
              className="form-control form-control-sm"
              value={f('payment_status')}
              onChange={(e) => set('payment_status', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Delivery Status</div>
            <input
              className="form-control form-control-sm"
              value={f('delivery_status')}
              onChange={(e) => set('delivery_status', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Warehouse ID</div>
            <input
              type="number"
              className="form-control form-control-sm"
              value={String(draft.warehouse_pkid ?? '')}
              onChange={(e) =>
                set(
                  'warehouse_pkid',
                  e.target.value ? Number(e.target.value) : null,
                )
              }
            />
          </div>
          <div>
            <div className="text-xs mb-1">Description</div>
            <input
              className="form-control form-control-sm"
              value={f('description')}
              onChange={(e) => set('description', e.target.value)}
            />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2">
          {canDelete && (
            <button
              type="button"
              className="kop-btn kop-btn-danger"
              onClick={() => setOpenConfirmDelete(true)}
            >
              {t('delete')}
            </button>
          )}
          <div className="flex items-center gap-2 ml-auto">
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
              disabled={!selected}
            >
              {t('save')}
            </button>
          </div>
        </div>
      </Modal>

      {/* ===== Delete Confirmation ===== */}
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

export default ComponentsSalesOrder;
