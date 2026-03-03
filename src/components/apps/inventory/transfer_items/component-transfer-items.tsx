'use client';

import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { useGetAllInventoryTransfer } from '@/hooks/inventory/inventory_transfer/useGetAllInventoryTransfer';
import { useCreateInventoryTransfer } from '@/hooks/inventory/inventory_transfer/useCreateInventoryTransfer';
import { useGetAllWarehouse } from '@/hooks/inventory/master_data/warehouse/useGetAllWarehouse';

import {
  InventoryTransferItemProperty,
  inventoryTransferItemInitialState,
} from '@/helpers/utils/inventory/inventory_transfer_item';

import {
  getCanCreateAllByRouter,
} from '@/constant/access_helper';

import {
  DataTable,
  ListToolbar,
  ReportPanel,
  DetailDataModal,
  DownloadDropdown,
  Modal,
} from '@/components/kop-ui';
import type { TableColumn, ControlColumn } from '@/components/kop-ui';

/* ------------------------------------------------------------------ */
/*  helpers                                                           */
/* ------------------------------------------------------------------ */

interface TransferRow {
  pkid: number;
  code: string;
  from_warehouse_pkid: number | null;
  to_warehouse_pkid: number | null;
  supplier_pkid: number | null;
  customer_pkid: number | null;
  reference_number: string;
  transfer_date: string;
  status: string;
  type: string;
  total_quantity: number;
  total_accepted_quantity: number;
  total_rejected_quantity: number;
  description: string;
  [key: string]: unknown;
}

interface TransferDraft {
  code: string;
  from_warehouse_id: number | null;
  to_warehouse_id: number | null;
  supplier_id: number | null;
  customer_id: number | null;
  reference_number: string;
  transfer_date: string;
  status: string;
  type: string;
  total_quantity: number;
  total_accepted_quantity: number;
  total_rejected_quantity: number;
  description: string;
}

const UI_SEARCH_KEY = 'koperasi.ui.inventory.transfers.searchKey.v1';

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

function matchQuery(row: TransferRow, query: string, searchKey: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const keys = searchKey
    ? [searchKey]
    : ['pkid', 'code', 'reference_number', 'status', 'type', 'description'];
  return keys.some((k) =>
    toText((row as Record<string, unknown>)[k]).toLowerCase().includes(q),
  );
}

/* ------------------------------------------------------------------ */
/*  component                                                         */
/* ------------------------------------------------------------------ */

const ComponentTransferItems = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  /* ---- backend hooks ---- */
  const { data: listData, isLoading } = useGetAllInventoryTransfer();
  const { data: warehouseData } = useGetAllWarehouse();
  const createMutation = useCreateInventoryTransfer();

  /* ---- RBAC ---- */
  const canCreate = getCanCreateAllByRouter('Transfer Items');

  /* ---- warehouse options / map ---- */
  const warehouseOptions = useMemo(() => {
    if (!Array.isArray(warehouseData)) return [];
    return warehouseData.map((w: Record<string, unknown>) => ({
      value: Number(w.pkid ?? w.id ?? 0),
      label: String(w.name ?? w.code ?? ''),
    }));
  }, [warehouseData]);

  const warehouseMap = useMemo(() => {
    const map = new Map<number, string>();
    for (const o of warehouseOptions) map.set(o.value, o.label);
    return map;
  }, [warehouseOptions]);

  /* ---- local state ---- */
  const [query, setQuery] = useState('');
  const [searchKey, setSearchKey] = useState(() =>
    loadString(UI_SEARCH_KEY, ''),
  );
  const [selected, setSelected] = useState<TransferRow | null>(null);
  const [openAdd, setOpenAdd] = useState(false);
  const [openDetail, setOpenDetail] = useState(false);
  const [draft, setDraft] = useState<TransferDraft>({
    code: '',
    from_warehouse_id: null,
    to_warehouse_id: null,
    supplier_id: null,
    customer_id: null,
    reference_number: '',
    transfer_date: new Date().toISOString().slice(0, 10),
    status: 'draft',
    type: 'purchase',
    total_quantity: 0,
    total_accepted_quantity: 0,
    total_rejected_quantity: 0,
    description: '',
  });

  /* ---- derived data ---- */
  const rows: TransferRow[] = useMemo(() => {
    if (!Array.isArray(listData)) return [];
    return listData.map((item: Record<string, unknown>) => ({
      pkid: Number(item.pkid ?? item.id ?? 0),
      code: String(item.code ?? ''),
      from_warehouse_pkid: item.from_warehouse_pkid != null ? Number(item.from_warehouse_pkid) : null,
      to_warehouse_pkid: item.to_warehouse_pkid != null ? Number(item.to_warehouse_pkid) : null,
      supplier_pkid: item.supplier_pkid != null ? Number(item.supplier_pkid) : null,
      customer_pkid: item.customer_pkid != null ? Number(item.customer_pkid) : null,
      reference_number: String(item.reference_number ?? ''),
      transfer_date: String(item.transfer_date ?? ''),
      status: String(item.status ?? ''),
      type: String(item.type ?? ''),
      total_quantity: Number(item.total_quantity ?? 0),
      total_accepted_quantity: Number(item.total_accepted_quantity ?? 0),
      total_rejected_quantity: Number(item.total_rejected_quantity ?? 0),
      description: String(item.description ?? ''),
    }));
  }, [listData]);

  const filtered = useMemo(
    () => rows.filter((r) => matchQuery(r, query, searchKey)),
    [rows, query, searchKey],
  );

  const report = useMemo(() => {
    const total = rows.length;
    const totalQty = rows.reduce((sum, r) => sum + r.total_quantity, 0);
    return { total, totalQty };
  }, [rows]);

  /* ---- columns ---- */
  const allColumns: Array<TableColumn<TransferRow>> = useMemo(
    () => [
      { key: 'pkid', label: 'ID', className: 'min-w-[90px]' },
      { key: 'code', label: t('code', 'Kode'), className: 'min-w-[140px]' },
      {
        key: 'from_warehouse_pkid',
        label: t('from_warehouse', 'Dari Gudang'),
        className: 'min-w-[180px]',
        render: (r: TransferRow) =>
          r.from_warehouse_pkid ? warehouseMap.get(r.from_warehouse_pkid) ?? '-' : '-',
      },
      {
        key: 'to_warehouse_pkid',
        label: t('to_warehouse', 'Ke Gudang'),
        className: 'min-w-[180px]',
        render: (r: TransferRow) =>
          r.to_warehouse_pkid ? warehouseMap.get(r.to_warehouse_pkid) ?? '-' : '-',
      },
      {
        key: 'transfer_date',
        label: t('transfer_date', 'Tanggal Transfer'),
        className: 'min-w-[140px]',
      },
      {
        key: 'type',
        label: t('type', 'Tipe'),
        className: 'min-w-[120px]',
      },
      {
        key: 'status',
        label: t('status', 'Status'),
        className: 'min-w-[120px]',
      },
      {
        key: 'reference_number',
        label: t('reference_number', 'Nomor Referensi'),
        className: 'min-w-[180px]',
      },
      {
        key: 'total_quantity',
        label: t('total_qty', 'Total Kuantitas'),
        className: 'min-w-[120px]',
      },
      {
        key: 'total_accepted_quantity',
        label: t('accepted_qty', 'Kuantitas Diterima'),
        className: 'min-w-[140px]',
      },
      {
        key: 'total_rejected_quantity',
        label: t('rejected_qty', 'Kuantitas Ditolak'),
        className: 'min-w-[140px]',
      },
      {
        key: 'description',
        label: t('description', 'Deskripsi'),
        className: 'min-w-[220px]',
      },
    ],
    [t, warehouseMap],
  );

  const controlColumns: ControlColumn[] = useMemo(
    () => allColumns.map((c) => ({ key: c.key, label: c.label })),
    [allColumns],
  );
  const [visibleKeys, setVisibleKeys] = useState<string[]>(() =>
    controlColumns.map((c) => c.key),
  );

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
          if (c.render) return c.render(r);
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

  function refetchData() {
    queryClient.invalidateQueries({ queryKey: ['listInventoryTransfer'] });
  }

  /* ---- detail fields ---- */
  const detailFields = useMemo(() => {
    if (!selected) return [];
    const used = new Set<string>();
    const base = allColumns
      .filter((c) => c && c.label)
      .map((c) => {
        used.add(String(c.key));
        const raw = c.render
          ? c.render(selected)
          : ((selected as Record<string, unknown>)?.[c.key] ?? '-');
        const value =
          raw === null || typeof raw === 'undefined'
            ? '-'
            : typeof raw === 'object' && !React.isValidElement(raw)
              ? JSON.stringify(raw)
              : raw;
        return {
          key: String(c.key),
          label: c.label,
          value: value as React.ReactNode,
        };
      });

    const formatExtra = (k: string, v: unknown) => {
      if (k === 'from_warehouse_pkid' || k === 'to_warehouse_pkid') {
        return v ? warehouseMap.get(Number(v)) ?? String(v) : '-';
      }
      if (v === null || typeof v === 'undefined') return '-';
      if (typeof v === 'boolean') return v ? t('yes', 'Yes') : t('no', 'No');
      if (typeof v === 'object') {
        try {
          return JSON.stringify(v);
        } catch {
          return String(v);
        }
      }
      return String(v);
    };

    const extras = Object.keys(selected)
      .filter((k) => !used.has(k))
      .sort()
      .map((k) => ({
        key: k,
        label: k,
        value: formatExtra(k, (selected as Record<string, unknown>)[k]),
      }));

    return [...base, ...extras];
  }, [allColumns, selected, t, warehouseMap]);

  async function onSubmitAdd() {
    try {
      const payload: InventoryTransferItemProperty = {
        ...inventoryTransferItemInitialState,
        from_warehouse_pkid: draft.from_warehouse_id,
        to_warehouse_pkid: draft.to_warehouse_id,
        supplier_pkid: draft.supplier_id,
        customer_pkid: draft.customer_id,
        reference_number: draft.reference_number,
        transfer_date: draft.transfer_date ? new Date(draft.transfer_date) : null,
        status: draft.status || 'draft',
        type: draft.type || 'purchase',
        total_quantity: Number(draft.total_quantity) || 0,
        total_accepted_quantity: Number(draft.total_accepted_quantity) || 0,
        total_rejected_quantity: Number(draft.total_rejected_quantity) || 0,
        description: draft.description,
        transferDetails: [],
      };
      await createMutation.mutateAsync(payload);
      setOpenAdd(false);
      refetchData();
      toast.success('Data berhasil ditambahkan.');
    } catch (e: unknown) {
      toast.error(
        `Gagal menambah data: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  }

  /* ================================================================ */
  /*  RENDER                                                          */
  /* ================================================================ */

  return (
    <div className='p-2 md:p-3 space-y-2'>
      {/* ---------- Report Panel ---------- */}
      <ReportPanel
        title={t('transfer_management', 'Manajemen Transfer Barang')}
        items={[
          {
            label: t('total', 'Total'),
            value: report.total,
            color: 'var(--subjudul-laporan-blue)',
          },
          {
            label: t('total_qty', 'Total Qty'),
            value: report.totalQty,
            color: 'var(--subjudul-laporan-green)',
          },
        ]}
      />

      {/* ---------- List Panel ---------- */}
      <div className='bg-panel border border-stroke rounded-xl p-2.5 space-y-2.5'>
        <ListToolbar
          title={t('transfer_management', 'Manajemen Transfer Barang')}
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
                  type='button'
                  className='kop-btn kop-btn-primary'
                  onClick={() => {
                    setDraft({
                      code: '',
                      from_warehouse_id: null,
                      to_warehouse_id: null,
                      supplier_id: null,
                      customer_id: null,
                      reference_number: '',
                      transfer_date: new Date().toISOString().slice(0, 10),
                      status: 'draft',
                      type: 'purchase',
                      total_quantity: 0,
                      total_accepted_quantity: 0,
                      total_rejected_quantity: 0,
                      description: '',
                    });
                    setOpenAdd(true);
                  }}
                >
                  {t('add_data', 'Tambah Data')}
                </button>
              )}
              <DownloadDropdown
                filenameBase='transfer-barang'
                headers={exportHeaders}
                rows={exportRows}
                disabled={filtered.length === 0}
                buttonClassName='kop-btn kop-btn-ghost'
              />
            </>
          }
        />

        {isLoading ? (
          <div className='text-sm text-font-teks-tipis'>{t('loading', 'Loading...')}</div>
        ) : null}

        <DataTable
          columns={allColumns}
          visibleKeys={visibleKeys}
          rows={filtered}
          getRowId={(r: TransferRow) => r.pkid}
          stickyHeader
          maxHeightClassName='max-h-[60vh]'
          pageSize={10}
          pageSizeOptions={[10, 20, 50, 0]}
          onRowClick={(row: TransferRow) => {
            setSelected(row);
            setOpenDetail(true);
          }}
        />
      </div>

      {/* ---------- Detail Modal ---------- */}
      <DetailDataModal
        open={openDetail}
        title={t('detail', 'Detail')}
        fields={detailFields}
        onClose={() => setOpenDetail(false)}
        widthClassName='max-w-xl'
      />

      {/* ---------- Add Modal ---------- */}
      <Modal
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        title={t('add_data', 'Tambah Data')}
        widthClassName='max-w-xl'
      >
        <div className='grid grid-cols-1 md:grid-cols-2 gap-2'>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>{t('code', 'Kode')}</div>
            <input
              className='form-control form-control-sm'
              value={String(draft.code ?? '')}
              onChange={(e) => setDraft((p) => ({ ...p, code: e.target.value }))}
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>{t('transfer_date', 'Tanggal Transfer')}</div>
            <input
              type='date'
              className='form-control form-control-sm'
              value={String(draft.transfer_date ?? '')}
              onChange={(e) => setDraft((p) => ({ ...p, transfer_date: e.target.value }))}
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>{t('status', 'Status')}</div>
            <input
              className='form-control form-control-sm'
              value={String(draft.status ?? '')}
              onChange={(e) => setDraft((p) => ({ ...p, status: e.target.value }))}
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>{t('from_warehouse', 'Dari Gudang')}</div>
            <select
              className='form-control form-control-sm'
              value={String(draft.from_warehouse_id ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  from_warehouse_id:
                    e.target.value === '' ? null : Number(e.target.value),
                }))
              }
            >
              <option value=''>-</option>
              {warehouseOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>{t('to_warehouse', 'Ke Gudang')}</div>
            <select
              className='form-control form-control-sm'
              value={String(draft.to_warehouse_id ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  to_warehouse_id:
                    e.target.value === '' ? null : Number(e.target.value),
                }))
              }
            >
              <option value=''>-</option>
              {warehouseOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>{t('type', 'Tipe')}</div>
            <select
              className='form-control form-control-sm'
              value={String(draft.type ?? 'purchase')}
              onChange={(e) => setDraft((p) => ({ ...p, type: e.target.value }))}
            >
              <option value='purchase'>purchase</option>
              <option value='sales'>sales</option>
              <option value='return'>return</option>
            </select>
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>{t('supplier', 'Supplier')} ID</div>
            <input
              className='form-control form-control-sm'
              inputMode='decimal'
              value={String(draft.supplier_id ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  supplier_id:
                    e.target.value === '' ? null : Number(e.target.value),
                }))
              }
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>{t('customer', 'Customer')} ID</div>
            <input
              className='form-control form-control-sm'
              inputMode='decimal'
              value={String(draft.customer_id ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  customer_id:
                    e.target.value === '' ? null : Number(e.target.value),
                }))
              }
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>{t('reference_number', 'Nomor Referensi')}</div>
            <input
              className='form-control form-control-sm'
              value={String(draft.reference_number ?? '')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, reference_number: e.target.value }))
              }
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>{t('total_qty', 'Total Kuantitas')}</div>
            <input
              className='form-control form-control-sm'
              inputMode='decimal'
              value={String(draft.total_quantity ?? 0)}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  total_quantity: Number(e.target.value),
                }))
              }
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>{t('accepted_qty', 'Kuantitas Diterima')}</div>
            <input
              className='form-control form-control-sm'
              inputMode='decimal'
              value={String(draft.total_accepted_quantity ?? 0)}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  total_accepted_quantity: Number(e.target.value),
                }))
              }
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>{t('rejected_qty', 'Kuantitas Ditolak')}</div>
            <input
              className='form-control form-control-sm'
              inputMode='decimal'
              value={String(draft.total_rejected_quantity ?? 0)}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  total_rejected_quantity: Number(e.target.value),
                }))
              }
            />
          </div>
          <div className='md:col-span-2'>
            <div className='text-xs mb-1 text-font-teks-tipis'>{t('description', 'Deskripsi')}</div>
            <input
              className='form-control form-control-sm'
              value={String(draft.description ?? '')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, description: e.target.value }))
              }
            />
          </div>
        </div>

        <div className='mt-5 flex items-center justify-end gap-2'>
          <button
            type='button'
            className='kop-btn kop-btn-ghost'
            onClick={() => setOpenAdd(false)}
          >
            {t('cancel', 'Batal')}
          </button>
          <button
            type='button'
            className='kop-btn kop-btn-primary'
            onClick={onSubmitAdd}
            disabled={!draft.transfer_date}
          >
            {t('save', 'Simpan')}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default ComponentTransferItems;
