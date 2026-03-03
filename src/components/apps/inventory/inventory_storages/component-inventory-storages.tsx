'use client';

import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  DataTable,
  ListToolbar,
  ReportPanel,
  DetailDataModal,
  DownloadDropdown,
} from '@/components/kop-ui';
import type { TableColumn, ControlColumn } from '@/components/kop-ui';

import { useGetAllItemInventories } from '@/hooks/inventory/inventory/useGetAllInventories';
import { useGetAllDropdownWarehouse } from '@/hooks/inventory/storage/useGetAllDropdownWarehouse';

/* ------------------------------------------------------------------ */
/*  types                                                             */
/* ------------------------------------------------------------------ */

interface StorageRow {
  pkid: number;
  item?: { code?: string; name?: string };
  item_name?: string;
  all_quantity?: number;
  clean_quantity?: number;
  Unit?: { code?: string };
  ItemCategory?: { name?: string };
  warehouse_pkid?: number;
  [key: string]: unknown;
}

interface WarehouseOption {
  pkid: number;
  name: string;
  [key: string]: unknown;
}

/* ------------------------------------------------------------------ */
/*  helpers                                                           */
/* ------------------------------------------------------------------ */

const UI_SEARCH_KEY = 'koperasi.ui.inventory.storages.searchKey.v1';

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

function toText(v: unknown): string {
  if (v === null || typeof v === 'undefined') return '';
  return String(v);
}

function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce((o, k) => {
    if (o && typeof o === 'object') return (o as Record<string, unknown>)[k];
    return undefined;
  }, obj as unknown);
}

function matchQuery(row: StorageRow, query: string, searchKey: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const paths = searchKey
    ? [searchKey]
    : ['item.code', 'item.name', 'item_name', 'Unit.code', 'ItemCategory.name'];
  return paths.some((p) =>
    toText(getNestedValue(row as Record<string, unknown>, p))
      .toLowerCase()
      .includes(q),
  );
}

/* ------------------------------------------------------------------ */
/*  component                                                         */
/* ------------------------------------------------------------------ */

const ComponentsInventoryStorages = () => {
  const { t } = useTranslation();

  /* ---- backend hooks ---- */
  const { data: listItemInventories, isLoading } = useGetAllItemInventories();
  const { data: listWarehouses } = useGetAllDropdownWarehouse();

  /* ---- local state ---- */
  const [query, setQuery] = useState('');
  const [searchKey, setSearchKey] = useState(() =>
    loadString(UI_SEARCH_KEY, ''),
  );
  const [selectedWarehouse, setSelectedWarehouse] = useState<number>(0);
  const [selected, setSelected] = useState<StorageRow | null>(null);
  const [openDetail, setOpenDetail] = useState(false);

  /* ---- warehouse options ---- */
  const warehouseOptions = useMemo<WarehouseOption[]>(
    () => (Array.isArray(listWarehouses) ? listWarehouses : []),
    [listWarehouses],
  );

  /* ---- derived data ---- */
  const rows: StorageRow[] = useMemo(
    () => (Array.isArray(listItemInventories) ? listItemInventories : []),
    [listItemInventories],
  );
  const filteredByWarehouse = useMemo(() => {
    if (!selectedWarehouse) return rows;
    return rows.filter(
      (r) =>
        Number(r.warehouse_pkid) === selectedWarehouse ||
        Number(r.pkid) === selectedWarehouse,
    );
  }, [rows, selectedWarehouse]);

  const filtered = useMemo(
    () => filteredByWarehouse.filter((r) => matchQuery(r, query, searchKey)),
    [filteredByWarehouse, query, searchKey],
  );

  const report = useMemo(() => {
    const total = filtered.length;
    const totalQty = filtered.reduce(
      (sum, r) => sum + (Number(r.all_quantity) || 0),
      0,
    );
    return { total, totalQty };
  }, [filtered]);

  /* ---- columns ---- */
  const allColumns: Array<TableColumn<StorageRow>> = useMemo(
    () => [
      {
        key: 'item.code',
        label: t('code'),
        className: 'min-w-[130px]',
        render: (r: StorageRow) => toText(r.item?.code ?? ''),
      },
      {
        key: 'item.name',
        label: t('item_code'),
        className: 'min-w-[160px]',
        render: (r: StorageRow) => toText(r.item?.name ?? ''),
      },
      {
        key: 'item_name',
        label: t('item_name'),
        className: 'min-w-[220px]',
        render: (r: StorageRow) => toText(r.item_name ?? ''),
      },
      {
        key: 'all_quantity',
        label: t('total_qty'),
        className: 'min-w-[130px]',
        render: (r: StorageRow) => toText(r.all_quantity ?? 0),
      },
      {
        key: 'clean_quantity',
        label: t('clean_qty'),
        className: 'min-w-[130px]',
        render: (r: StorageRow) => toText(r.clean_quantity ?? 0),
      },
      {
        key: 'Unit.code',
        label: t('unit'),
        className: 'min-w-[100px]',
        render: (r: StorageRow) => toText(r.Unit?.code ?? ''),
      },
      {
        key: 'ItemCategory.name',
        label: t('category'),
        className: 'min-w-[180px]',
        render: (r: StorageRow) => toText(r.ItemCategory?.name ?? ''),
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
        exportColumns.map((c) =>
          c.render ? c.render(r) : (r as Record<string, unknown>)?.[c.key] ?? '',
        ),
      ),
    [filtered, exportColumns],
  );

  /* ---- handlers ---- */
  function onSearchKeyChange(next: string) {
    setSearchKey(next);
    saveString(UI_SEARCH_KEY, next);
  }

  /* ---- detail fields ---- */
  const detailFields = useMemo(() => {
    if (!selected) return [];
    return allColumns
      .filter((c) => c && c.label)
      .map((c) => ({
        key: String(c.key),
        label: c.label,
        value: c.render
          ? c.render(selected)
          : String(
              (selected as Record<string, unknown>)?.[c.key] ?? '-',
            ),
      }));
  }, [allColumns, selected]);

  /* ================================================================ */
  /*  RENDER                                                          */
  /* ================================================================ */

  return (
    <div className='pt-[5px] p-2 md:p-3 space-y-2'>
      {/* ---------- Report Panel ---------- */}
      <ReportPanel
        title={t('inventory_storage')}
        items={[
          {
            label: t('total'),
            value: report.total,
            color: 'var(--subjudul-laporan-blue)',
          },
          {
            label: t('total_qty'),
            value: report.totalQty,
            color: 'var(--subjudul-laporan-green)',
          },
        ]}
      />

      {/* ---------- List Panel ---------- */}
      <div className='bg-panel border border-stroke rounded-xl p-2.5 space-y-2.5'>
        {/* Warehouse filter */}
        <div className='flex items-center gap-2'>
          <label className='text-xs text-font-teks-tipis whitespace-nowrap'>
            {t('warehouse')}
          </label>
          <select
            className='form-control form-control-sm w-[250px]'
            value={selectedWarehouse}
            onChange={(e) => setSelectedWarehouse(Number(e.target.value))}
          >
            <option value={0}>{t('all')}</option>
            {warehouseOptions.map((w) => (
              <option key={w.pkid} value={w.pkid}>
                {w.name}
              </option>
            ))}
          </select>
        </div>

        <ListToolbar
          title={t('inventory_storage')}
          columns={controlColumns}
          visibleKeys={visibleKeys}
          onVisibleKeysChange={setVisibleKeys}
          query={query}
          onQueryChange={setQuery}
          searchKey={searchKey}
          onSearchKeyChange={onSearchKeyChange}
          actions={
            <DownloadDropdown
              filenameBase='stok-gudang'
              headers={exportHeaders}
              rows={exportRows}
              disabled={filtered.length === 0}
              buttonClassName='kop-btn kop-btn-ghost'
            />
          }
        />

        {isLoading ? (
          <div className='text-sm text-font-teks-tipis'>{t('loading')}</div>
        ) : null}

        <DataTable
          columns={allColumns}
          visibleKeys={visibleKeys}
          rows={filtered}
          getRowId={(r: StorageRow) => r.pkid ?? 0}
          stickyHeader
          maxHeightClassName='max-h-[60vh]'
          pageSize={10}
          pageSizeOptions={[10, 20, 50, 0]}
          onRowClick={(row: StorageRow) => {
            setSelected(row);
            setOpenDetail(true);
          }}
        />
      </div>

      {/* ---------- Detail Modal ---------- */}
      <DetailDataModal
        open={openDetail}
        title={t('detail')}
        fields={detailFields}
        onClose={() => setOpenDetail(false)}
        widthClassName='max-w-xl'
      />
    </div>
  );
};

export default ComponentsInventoryStorages;
