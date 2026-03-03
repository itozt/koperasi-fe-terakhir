'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { useGetAllItemWarehouse } from '@/hooks/inventory/item_warehouse/useGetAllItemWarehouse';
import { useCreateItemWarehouse } from '@/hooks/inventory/item_warehouse/useCreateItemWarehouse';
import { useGetAllItemForDropdown } from '@/hooks/inventory/items/item/useGetAllItemForDropdown';
import { useGetAllWarehouse } from '@/hooks/inventory/master_data/warehouse/useGetAllWarehouse';

import {
  ItemWarehouseProperty,
  ItemWarehouseInitialState,
} from '@/helpers/utils/inventory/item_warehouse/itemWarehouse';

import { getCanCreateAllByRouter } from '@/constant/access_helper';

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

type Option = { value: number; label: string };

interface StockRow {
  pkid: number;
  item_pkid: number | null;
  warehouse_pkid: number | null;
  quantity: number | null;
  reorder_level: number | null;
  reorder_quantity: number | null;
  last_restocked: string | null;
  expiry_date: string | null;
  [key: string]: unknown;
}

const UI_SEARCH_KEY = 'koperasi.ui.inventory.itemWarehouses.searchKey.v1';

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

function matchQuery(row: StockRow, query: string, searchKey: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const keys = searchKey
    ? [searchKey]
    : [
        'pkid',
        'item_pkid',
        'warehouse_pkid',
        'quantity',
        'reorder_level',
        'reorder_quantity',
        'last_restocked',
        'expiry_date',
      ];
  return keys.some((k) =>
    toText((row as Record<string, unknown>)[k]).toLowerCase().includes(q),
  );
}

/* ------------------------------------------------------------------ */
/*  component                                                         */
/* ------------------------------------------------------------------ */

const ComponentsInventoryWarehouse = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  /* ---- backend hooks ---- */
  const { data: listData, isLoading } = useGetAllItemWarehouse();
  const { data: itemsData } = useGetAllItemForDropdown();
  const { data: warehouseData } = useGetAllWarehouse();
  const createMutation = useCreateItemWarehouse();

  /* ---- RBAC ---- */
  const canCreate = getCanCreateAllByRouter('Item Warehouse');

  /* ---- dropdown options / maps ---- */
  const itemOptions = useMemo<Option[]>(() => {
    if (!Array.isArray(itemsData)) return [];
    return itemsData.map((i: Record<string, unknown>) => ({
      value: Number(i.pkid ?? i.id ?? 0),
      label: `${String(i.code ?? '')} - ${String(i.name ?? '')}`,
    }));
  }, [itemsData]);

  const warehouseOptions = useMemo<Option[]>(() => {
    if (!Array.isArray(warehouseData)) return [];
    return warehouseData.map((w: Record<string, unknown>) => ({
      value: Number(w.pkid ?? w.id ?? 0),
      label: `${String(w.code ?? '')} - ${String(w.name ?? '')}`,
    }));
  }, [warehouseData]);

  const itemMap = useMemo(
    () => new Map<number, string>(itemOptions.map((o) => [o.value, o.label])),
    [itemOptions],
  );
  const warehouseMap = useMemo(
    () =>
      new Map<number, string>(
        warehouseOptions.map((o) => [o.value, o.label]),
      ),
    [warehouseOptions],
  );

  /* ---- local state ---- */
  const [query, setQuery] = useState('');
  const [searchKey, setSearchKey] = useState(() =>
    loadString(UI_SEARCH_KEY, ''),
  );
  const [selected, setSelected] = useState<StockRow | null>(null);
  const [openAdd, setOpenAdd] = useState(false);
  const [openDetail, setOpenDetail] = useState(false);

  const [draft, setDraft] = useState<ItemWarehouseProperty>({
    ...ItemWarehouseInitialState,
  });

  /* ---- auto-select first item & warehouse ---- */
  useEffect(() => {
    const firstItem = itemOptions[0]?.value ?? null;
    const firstWh = warehouseOptions[0]?.value ?? null;
    setDraft((p) => ({
      ...p,
      item_pkid: p.item_pkid || firstItem,
      warehouse_pkid: p.warehouse_pkid || firstWh,
    }));
  }, [itemOptions, warehouseOptions]);

  /* ---- derived data ---- */
  const rows: StockRow[] = useMemo(() => {
    if (!Array.isArray(listData)) return [];
    return listData.map((item: Record<string, unknown>) => ({
      pkid: Number(item.pkid ?? item.id ?? 0),
      item_pkid: item.item_pkid != null ? Number(item.item_pkid) : null,
      warehouse_pkid:
        item.warehouse_pkid != null ? Number(item.warehouse_pkid) : null,
      quantity: item.quantity != null ? Number(item.quantity) : null,
      reorder_level:
        item.reorder_level != null ? Number(item.reorder_level) : null,
      reorder_quantity:
        item.reorder_quantity != null ? Number(item.reorder_quantity) : null,
      last_restocked: item.last_restocked
        ? String(item.last_restocked)
        : null,
      expiry_date: item.expiry_date ? String(item.expiry_date) : null,
    }));
  }, [listData]);

  const filtered = useMemo(
    () => rows.filter((r) => matchQuery(r, query, searchKey)),
    [rows, query, searchKey],
  );

  const report = useMemo(() => {
    const total = rows.length;
    const totalQty = rows.reduce(
      (sum, r) => sum + (Number(r.quantity) || 0),
      0,
    );
    const expiring = rows.filter((r) => Boolean(r.expiry_date)).length;
    return { total, totalQty, expiring };
  }, [rows]);

  /* ---- columns ---- */
  const allColumns: Array<TableColumn<StockRow>> = useMemo(
    () => [
      { key: 'pkid', label: 'ID', className: 'min-w-[90px]' },
      {
        key: 'item_pkid',
        label: t('form_in_inventory_warehouse_item_name', 'Item'),
        className: 'min-w-[280px]',
        render: (r: StockRow) =>
          r.item_pkid ? (itemMap.get(r.item_pkid) ?? String(r.item_pkid)) : '-',
      },
      {
        key: 'warehouse_pkid',
        label: t('warehouse', 'Warehouse'),
        className: 'min-w-[280px]',
        render: (r: StockRow) =>
          r.warehouse_pkid
            ? (warehouseMap.get(r.warehouse_pkid) ?? String(r.warehouse_pkid))
            : '-',
      },
      {
        key: 'quantity',
        label: t('form_in_inventory_warehouse_quantity', 'Quantity'),
        className: 'min-w-[140px]',
      },
      {
        key: 'reorder_level',
        label: t('form_in_inventory_warehouse_reorder_level', 'Reorder Level'),
        className: 'min-w-[160px]',
        render: (r: StockRow) => String(r.reorder_level ?? '-'),
      },
      {
        key: 'reorder_quantity',
        label: t(
          'form_in_inventory_warehouse_reorder_quantity',
          'Reorder Qty',
        ),
        className: 'min-w-[160px]',
        render: (r: StockRow) => String(r.reorder_quantity ?? '-'),
      },
      {
        key: 'last_restocked',
        label: t(
          'form_in_inventory_warehouse_last_restocked',
          'Last Restocked',
        ),
        className: 'min-w-[180px]',
        render: (r: StockRow) => String(r.last_restocked ?? '-'),
      },
      {
        key: 'expiry_date',
        label: t('form_in_inventory_warehouse_expiry_date', 'Expiry Date'),
        className: 'min-w-[180px]',
        render: (r: StockRow) => String(r.expiry_date ?? '-'),
      },
    ],
    [t, itemMap, warehouseMap],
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
          if (c.key === 'item_pkid')
            return r.item_pkid
              ? (itemMap.get(r.item_pkid) ?? r.item_pkid)
              : '';
          if (c.key === 'warehouse_pkid')
            return r.warehouse_pkid
              ? (warehouseMap.get(r.warehouse_pkid) ?? r.warehouse_pkid)
              : '';
          return (r as Record<string, unknown>)?.[c.key] ?? '';
        }),
      ),
    [filtered, exportColumns, itemMap, warehouseMap],
  );

  /* ---- handlers ---- */
  function onSearchKeyChange(next: string) {
    setSearchKey(next);
    saveString(UI_SEARCH_KEY, next);
  }

  function refetchData() {
    queryClient.invalidateQueries({ queryKey: ['listItemWarehouse'] });
  }

  /* ---- detail fields ---- */
  const detailFields = useMemo(() => {
    if (!selected) return [];
    return allColumns
      .filter((c) => c && c.label)
      .map((c) => {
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
  }, [allColumns, selected]);

  async function onSubmitAdd() {
    try {
      const payload: ItemWarehouseProperty = {
        item_pkid: Number(draft.item_pkid) || null,
        warehouse_pkid: Number(draft.warehouse_pkid) || null,
        quantity: Number(draft.quantity) || 0,
        reorder_level:
          draft.reorder_level === null || draft.reorder_level === undefined
            ? null
            : Number(draft.reorder_level),
        reorder_quantity:
          draft.reorder_quantity === null || draft.reorder_quantity === undefined
            ? null
            : Number(draft.reorder_quantity),
        last_restocked: draft.last_restocked ?? null,
        expiry_date: draft.expiry_date ?? null,
      };
      await createMutation.mutateAsync(payload as never);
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
        title={t('stok_gudang', 'Stok Gudang')}
        items={[
          {
            label: t('total', 'Total'),
            value: report.total,
            color: 'var(--subjudul-laporan-blue)',
          },
          {
            label: t('form_in_inventory_warehouse_quantity', 'Total Qty'),
            value: report.totalQty,
            color: 'var(--subjudul-laporan-green)',
          },
          {
            label: t('form_in_inventory_warehouse_expiry_date', 'Has Expiry'),
            value: report.expiring,
            color: 'var(--subjudul-laporan-red)',
          },
        ]}
      />

      {/* ---------- List Panel ---------- */}
      <div className='bg-panel border border-stroke rounded-xl p-2.5 space-y-2.5'>
        <ListToolbar
          title={t('stok_gudang', 'Stok Gudang')}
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
                      item_pkid: itemOptions[0]?.value ?? null,
                      warehouse_pkid: warehouseOptions[0]?.value ?? null,
                      quantity: 0,
                      reorder_level: null,
                      reorder_quantity: null,
                      last_restocked: null,
                      expiry_date: null,
                    });
                    setOpenAdd(true);
                  }}
                >
                  {t('add_data', 'Tambah Data')}
                </button>
              )}
              <DownloadDropdown
                filenameBase='stok-gudang'
                headers={exportHeaders}
                rows={exportRows}
                disabled={filtered.length === 0}
                buttonClassName='kop-btn kop-btn-ghost'
              />
            </>
          }
        />

        {isLoading ? (
          <div className='text-sm text-font-teks-tipis'>
            {t('loading', 'Loading...')}
          </div>
        ) : null}

        <DataTable
          columns={allColumns}
          visibleKeys={visibleKeys}
          rows={filtered}
          getRowId={(r: StockRow) => r.pkid}
          stickyHeader
          maxHeightClassName='max-h-[60vh]'
          pageSize={10}
          pageSizeOptions={[10, 20, 50, 0]}
          onRowClick={(row: StockRow) => {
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
        widthClassName='max-w-2xl'
      />

      {/* ---------- Add Modal ---------- */}
      <Modal
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        title={t('add_data', 'Tambah Data')}
        widthClassName='max-w-2xl'
      >
        <div className='grid grid-cols-1 md:grid-cols-2 gap-2'>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>
              {t('form_in_inventory_warehouse_item_name', 'Item')}
            </div>
            <select
              className='form-control form-control-sm'
              value={String(draft.item_pkid || '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  item_pkid: Number(e.target.value),
                }))
              }
            >
              <option value=''>-</option>
              {itemOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>
              {t('warehouse', 'Warehouse')}
            </div>
            <select
              className='form-control form-control-sm'
              value={String(draft.warehouse_pkid || '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  warehouse_pkid: Number(e.target.value),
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
            <div className='text-xs mb-1 text-font-teks-tipis'>
              {t('form_in_inventory_warehouse_quantity', 'Quantity')}
            </div>
            <input
              className='form-control form-control-sm'
              inputMode='decimal'
              value={String(draft.quantity ?? 0)}
              onChange={(e) =>
                setDraft((p) => ({ ...p, quantity: Number(e.target.value) }))
              }
            />
          </div>

          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>
              {t(
                'form_in_inventory_warehouse_reorder_level',
                'Reorder Level',
              )}
            </div>
            <input
              className='form-control form-control-sm'
              inputMode='decimal'
              value={
                draft.reorder_level === null ||
                draft.reorder_level === undefined
                  ? ''
                  : String(draft.reorder_level)
              }
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  reorder_level:
                    e.target.value === '' ? null : Number(e.target.value),
                }))
              }
            />
          </div>

          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>
              {t(
                'form_in_inventory_warehouse_reorder_quantity',
                'Reorder Qty',
              )}
            </div>
            <input
              className='form-control form-control-sm'
              inputMode='decimal'
              value={
                draft.reorder_quantity === null ||
                draft.reorder_quantity === undefined
                  ? ''
                  : String(draft.reorder_quantity)
              }
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  reorder_quantity:
                    e.target.value === '' ? null : Number(e.target.value),
                }))
              }
            />
          </div>

          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>
              {t(
                'form_in_inventory_warehouse_last_restocked',
                'Last Restocked',
              )}
            </div>
            <input
              type='date'
              className='form-control form-control-sm'
              value={String(draft.last_restocked ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  last_restocked: e.target.value || null,
                }))
              }
            />
          </div>

          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>
              {t('form_in_inventory_warehouse_expiry_date', 'Expiry Date')}
            </div>
            <input
              type='date'
              className='form-control form-control-sm'
              value={String(draft.expiry_date ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  expiry_date: e.target.value || null,
                }))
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
            disabled={!draft.item_pkid || !draft.warehouse_pkid}
          >
            {t('save', 'Simpan')}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default ComponentsInventoryWarehouse;
