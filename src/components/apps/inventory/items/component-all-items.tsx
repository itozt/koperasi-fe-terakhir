'use client';

import { useQueryClient } from '@tanstack/react-query';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useCreateItem } from '@/hooks/inventory/items/item/useCreateItem';
import { useDeleteItem } from '@/hooks/inventory/items/item/useDeleteItem';
import { useGetAllItem } from '@/hooks/inventory/items/item/useGetAllItem';
import { useUpdateItem } from '@/hooks/inventory/items/item/useUpdateItem';
import { useGetAllCategories } from '@/hooks/inventory/items/useGetAllCategories';
import { useGetAllUnits } from '@/hooks/inventory/items/useGetAllUnits';

import type { ControlColumn,TableColumn } from '@/components/kop-ui';
import {
  ConfirmDialog,
  DataTable,
  DetailDataModal,
  DownloadDropdown,
  ListToolbar,
  Modal,
  ReportPanel,
} from '@/components/kop-ui';

import {
  getCanCreateAllByRouter,
  getCanDeleteAllByRouter,
  getCanUpdateAllByRouter,
} from '@/constant/access_helper';
import {
  ItemCreatePayload,
  ItemUpdatePayload,
} from '@/helpers/utils/inventory/item/item';

/* ------------------------------------------------------------------ */
/*  helpers                                                           */
/* ------------------------------------------------------------------ */

interface ItemRow {
  pkid: number;
  code: string;
  name: string;
  item_category_pkid: number;
  unit_pkid: number;
  tax_pkid: number | null;
  currency_code: string;
  purchase_price: number;
  selling_price: number;
  description: string;
  sku: string;
  barcode: string;
  weight: number;
  dimensions: number;
  status: boolean;
  [key: string]: unknown;
}

interface ItemDraft {
  code: string;
  item_category_id: number;
  unit_id: number;
  tax_id: number | null;
  currency_code: string;
  name: string;
  purchase_price: number;
  selling_price: number;
  description: string;
  status: boolean;
  sku: string;
  barcode: string;
  weight: number;
  dimensions: number;
}

const UI_SEARCH_KEY = 'koperasi.ui.inventory.items.searchKey.v1';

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

function matchQuery(row: ItemRow, query: string, searchKey: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const keys = searchKey
    ? [searchKey]
    : ['pkid', 'code', 'name', 'sku', 'barcode', 'currency_code', 'status'];
  return keys.some((k) =>
    toText((row as Record<string, unknown>)[k]).toLowerCase().includes(q),
  );
}

function formatCurrency(value: number | null | undefined, code?: string): string {
  const c = code || 'IDR';
  const v = value ?? 0;
  try {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: c,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(v);
  } catch {
    return `${c} ${v.toLocaleString('id-ID')}`;
  }
}

/* ------------------------------------------------------------------ */
/*  component                                                         */
/* ------------------------------------------------------------------ */

const ComponentsAllItems = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  /* ---- backend hooks ---- */
  const { data: listData, isLoading } = useGetAllItem();
  const { data: categoriesData } = useGetAllCategories();
  const { data: unitsData } = useGetAllUnits();
  const createMutation = useCreateItem();
  const updateMutation = useUpdateItem();
  const deleteMutation = useDeleteItem();

  /* ---- RBAC ---- */
  const canCreate = getCanCreateAllByRouter('Item');
  const canUpdate = getCanUpdateAllByRouter('Item');
  const canDelete = getCanDeleteAllByRouter('Item');

  /* ---- category / unit options ---- */
  const categoryOptions = useMemo(() => {
    if (!Array.isArray(categoriesData)) return [];
    return categoriesData.map((c: Record<string, unknown>) => ({
      value: Number(c.pkid ?? c.id ?? 0),
      label: String(c.name ?? ''),
    }));
  }, [categoriesData]);

  const categoryMap = useMemo(() => {
    const map = new Map<number, string>();
    for (const o of categoryOptions) map.set(o.value, o.label);
    return map;
  }, [categoryOptions]);

  const unitOptions = useMemo(() => {
    if (!Array.isArray(unitsData)) return [];
    return unitsData.map((u: Record<string, unknown>) => ({
      value: Number(u.pkid ?? u.id ?? 0),
      label: String(u.name ?? u.symbol ?? ''),
    }));
  }, [unitsData]);

  const unitMap = useMemo(() => {
    const map = new Map<number, string>();
    for (const o of unitOptions) map.set(o.value, o.label);
    return map;
  }, [unitOptions]);

  /* ---- local state ---- */
  const [query, setQuery] = useState('');
  const [searchKey, setSearchKey] = useState(() =>
    loadString(UI_SEARCH_KEY, ''),
  );
  const [selected, setSelected] = useState<ItemRow | null>(null);
  const [openAdd, setOpenAdd] = useState(false);
  const [openDetail, setOpenDetail] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [draft, setDraft] = useState<ItemDraft>({
    code: '',
    item_category_id: 0,
    unit_id: 0,
    tax_id: null,
    currency_code: 'IDR',
    name: '',
    purchase_price: 0,
    selling_price: 0,
    description: '',
    status: true,
    sku: '',
    barcode: '',
    weight: 0,
    dimensions: 0,
  });

  /* ---- derived data ---- */
  const rows: ItemRow[] = useMemo(() => {
    if (!Array.isArray(listData)) return [];
    return listData.map((item: Record<string, unknown>) => ({
      pkid: Number(item.pkid ?? item.id ?? 0),
      code: String(item.code ?? ''),
      name: String(item.name ?? ''),
      item_category_pkid: Number(item.item_category_pkid ?? item.item_category_id ?? 0),
      unit_pkid: Number(item.unit_pkid ?? item.unit_id ?? 0),
      tax_pkid: item.tax_pkid != null ? Number(item.tax_pkid) : null,
      currency_code: String(item.currency_code ?? 'IDR'),
      purchase_price: Number(item.purchase_price ?? 0),
      selling_price: Number(item.selling_price ?? 0),
      description: String(item.description ?? ''),
      sku: String(item.sku ?? ''),
      barcode: String(item.barcode ?? ''),
      weight: Number(item.weight ?? 0),
      dimensions: Number(item.dimensions ?? 0),
      status: Boolean(item.status),
    }));
  }, [listData]);

  const filtered = useMemo(
    () => rows.filter((r) => matchQuery(r, query, searchKey)),
    [rows, query, searchKey],
  );

  const report = useMemo(() => {
    const total = rows.length;
    const active = rows.filter((r) => r.status).length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [rows]);

  /* ---- columns ---- */
  const allColumns: Array<TableColumn<ItemRow>> = useMemo(
    () => [
      { key: 'pkid', label: 'ID', className: 'min-w-[90px]' },
      { key: 'code', label: t('code', 'Code'), className: 'min-w-[140px]' },
      { key: 'name', label: t('name', 'Name'), className: 'min-w-[220px]' },
      {
        key: 'item_category_pkid',
        label: t('category', 'Category'),
        className: 'min-w-[160px]',
        render: (r: ItemRow) => categoryMap.get(r.item_category_pkid) ?? '-',
      },
      {
        key: 'unit_pkid',
        label: t('unit', 'Unit'),
        className: 'min-w-[120px]',
        render: (r: ItemRow) => unitMap.get(r.unit_pkid) ?? '-',
      },
      { key: 'currency_code', label: t('currency', 'Currency'), className: 'min-w-[100px]' },
      {
        key: 'purchase_price',
        label: t('purchase_price', 'Purchase Price'),
        className: 'min-w-[160px]',
        render: (r: ItemRow) => formatCurrency(r.purchase_price, r.currency_code),
      },
      {
        key: 'selling_price',
        label: t('selling_price', 'Selling Price'),
        className: 'min-w-[160px]',
        render: (r: ItemRow) => formatCurrency(r.selling_price, r.currency_code),
      },
      { key: 'sku', label: 'SKU', className: 'min-w-[140px]' },
      { key: 'barcode', label: t('barcode', 'Barcode'), className: 'min-w-[140px]' },
      {
        key: 'weight',
        label: t('weight', 'Weight'),
        className: 'min-w-[100px]',
      },
      {
        key: 'dimensions',
        label: t('dimensions', 'Dimensions'),
        className: 'min-w-[120px]',
      },
      {
        key: 'status',
        label: t('status', 'Status'),
        className: 'min-w-[120px]',
        render: (r: ItemRow) =>
          r.status ? t('status_active', 'Active') : t('status_inactive', 'Inactive'),
      },
    ],
    [t, categoryMap, unitMap],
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
    queryClient.invalidateQueries({ queryKey: ['listItem'] });
  }

  function makeDraftFromRow(row: ItemRow): ItemDraft {
    return {
      code: row.code,
      item_category_id: row.item_category_pkid,
      unit_id: row.unit_pkid,
      tax_id: row.tax_pkid,
      currency_code: row.currency_code,
      name: row.name,
      purchase_price: row.purchase_price,
      selling_price: row.selling_price,
      description: row.description,
      status: row.status,
      sku: row.sku,
      barcode: row.barcode,
      weight: row.weight,
      dimensions: row.dimensions,
    };
  }

  async function onSubmitAdd() {
    try {
      const payload: ItemCreatePayload = {
        code: draft.code || `ITEM-${Date.now()}`,
        item_category_id: Number(draft.item_category_id) || 0,
        unit_id: Number(draft.unit_id) || 0,
        tax_id: draft.tax_id,
        currency_code: draft.currency_code,
        name: draft.name,
        purchase_price: Number(draft.purchase_price) || 0,
        selling_price: Number(draft.selling_price) || 0,
        description: draft.description,
        status: Boolean(draft.status),
        sku: draft.sku,
        barcode: draft.barcode,
        weight: Number(draft.weight) || 0,
        dimensions: Number(draft.dimensions) || 0,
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

  async function onSubmitEdit() {
    if (!selected?.pkid) return;
    try {
      const payload: ItemUpdatePayload = {
        code: draft.code,
        item_category_id: Number(draft.item_category_id) || 0,
        unit_id: Number(draft.unit_id) || 0,
        tax_id: draft.tax_id,
        currency_code: draft.currency_code,
        name: draft.name,
        purchase_price: Number(draft.purchase_price) || 0,
        selling_price: Number(draft.selling_price) || 0,
        description: draft.description,
        status: Boolean(draft.status),
        sku: draft.sku,
        barcode: draft.barcode,
        weight: Number(draft.weight) || 0,
        dimensions: Number(draft.dimensions) || 0,
      };
      await updateMutation.mutateAsync({ pkid: selected.pkid, data: payload });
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
      await deleteMutation.mutateAsync(selected.pkid);
      setOpenConfirmDelete(false);
      setOpenEdit(false);
      setOpenDetail(false);
      setSelected(null);
      refetchData();
      toast.success('Data berhasil dihapus.');
    } catch (e: unknown) {
      toast.error(
        `Gagal menghapus data: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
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

  const canSave =
    Boolean(draft.name) &&
    Number(draft.item_category_id) > 0 &&
    Number(draft.unit_id) > 0 &&
    Boolean(draft.currency_code);

  /* ---- form fields renderer ---- */
  const renderFormFields = () => (
    <div className='grid grid-cols-1 md:grid-cols-2 gap-2'>
      <div>
        <div className='text-xs mb-1 text-font-teks-tipis'>Code</div>
        <input
          className='form-control form-control-sm'
          value={draft.code}
          onChange={(e) => setDraft((p) => ({ ...p, code: e.target.value }))}
        />
      </div>
      <div>
        <div className='text-xs mb-1 text-font-teks-tipis'>Currency</div>
        <input
          className='form-control form-control-sm'
          value={draft.currency_code}
          onChange={(e) =>
            setDraft((p) => ({ ...p, currency_code: e.target.value }))
          }
        />
      </div>
      <div>
        <div className='text-xs mb-1 text-font-teks-tipis'>Name</div>
        <input
          className='form-control form-control-sm'
          value={draft.name}
          onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
        />
      </div>
      <div>
        <div className='text-xs mb-1 text-font-teks-tipis'>Category</div>
        <select
          className='form-control form-control-sm'
          value={String(draft.item_category_id || '')}
          onChange={(e) =>
            setDraft((p) => ({
              ...p,
              item_category_id: Number(e.target.value),
            }))
          }
        >
          <option value=''>-</option>
          {categoryOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <div className='text-xs mb-1 text-font-teks-tipis'>Unit</div>
        <select
          className='form-control form-control-sm'
          value={String(draft.unit_id || '')}
          onChange={(e) =>
            setDraft((p) => ({ ...p, unit_id: Number(e.target.value) }))
          }
        >
          <option value=''>-</option>
          {unitOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <div className='text-xs mb-1 text-font-teks-tipis'>Purchase Price</div>
        <input
          className='form-control form-control-sm'
          inputMode='decimal'
          value={String(draft.purchase_price ?? 0)}
          onChange={(e) =>
            setDraft((p) => ({
              ...p,
              purchase_price: Number(e.target.value),
            }))
          }
        />
      </div>
      <div>
        <div className='text-xs mb-1 text-font-teks-tipis'>Selling Price</div>
        <input
          className='form-control form-control-sm'
          inputMode='decimal'
          value={String(draft.selling_price ?? 0)}
          onChange={(e) =>
            setDraft((p) => ({
              ...p,
              selling_price: Number(e.target.value),
            }))
          }
        />
      </div>
      <div>
        <div className='text-xs mb-1 text-font-teks-tipis'>SKU</div>
        <input
          className='form-control form-control-sm'
          value={draft.sku ?? ''}
          onChange={(e) => setDraft((p) => ({ ...p, sku: e.target.value }))}
        />
      </div>
      <div>
        <div className='text-xs mb-1 text-font-teks-tipis'>Barcode</div>
        <input
          className='form-control form-control-sm'
          value={draft.barcode ?? ''}
          onChange={(e) => setDraft((p) => ({ ...p, barcode: e.target.value }))}
        />
      </div>
      <div>
        <div className='text-xs mb-1 text-font-teks-tipis'>Weight</div>
        <input
          className='form-control form-control-sm'
          inputMode='decimal'
          value={String(draft.weight ?? 0)}
          onChange={(e) =>
            setDraft((p) => ({ ...p, weight: Number(e.target.value) }))
          }
        />
      </div>
      <div>
        <div className='text-xs mb-1 text-font-teks-tipis'>Dimensions</div>
        <input
          className='form-control form-control-sm'
          inputMode='decimal'
          value={String(draft.dimensions ?? 0)}
          onChange={(e) =>
            setDraft((p) => ({ ...p, dimensions: Number(e.target.value) }))
          }
        />
      </div>
      <div>
        <div className='text-xs mb-1 text-font-teks-tipis'>Description</div>
        <input
          className='form-control form-control-sm'
          value={draft.description ?? ''}
          onChange={(e) =>
            setDraft((p) => ({ ...p, description: e.target.value }))
          }
        />
      </div>
      <div className='flex items-center gap-2'>
        <input
          type='checkbox'
          checked={Boolean(draft.status)}
          onChange={(e) =>
            setDraft((p) => ({ ...p, status: e.target.checked }))
          }
        />
        <span className='text-xs text-font-teks-tipis'>Active</span>
      </div>
    </div>
  );

  /* ================================================================ */
  /*  RENDER                                                          */
  /* ================================================================ */

  return (
    <div className='pt-[5px] p-2 md:p-3 space-y-2'>
      {/* ---------- Report Panel ---------- */}
      <ReportPanel
        title={t('item_management', 'Manajemen Barang')}
        items={[
          {
            label: t('total', 'Total'),
            value: report.total,
            color: 'var(--subjudul-laporan-blue)',
          },
          {
            label: t('status_active', 'Active'),
            value: report.active,
            color: 'var(--subjudul-laporan-green)',
          },
          {
            label: t('status_inactive', 'Inactive'),
            value: report.inactive,
            color: 'var(--subjudul-laporan-red)',
          },
        ]}
      />

      {/* ---------- List Panel ---------- */}
      <div className='bg-panel border border-stroke rounded-xl p-2.5 space-y-2.5'>
        <ListToolbar
          title={t('item_management', 'Manajemen Barang')}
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
                      item_category_id: categoryOptions[0]?.value ?? 0,
                      unit_id: unitOptions[0]?.value ?? 0,
                      tax_id: null,
                      currency_code: 'IDR',
                      name: '',
                      purchase_price: 0,
                      selling_price: 0,
                      description: '',
                      status: true,
                      sku: '',
                      barcode: '',
                      weight: 0,
                      dimensions: 0,
                    });
                    setOpenAdd(true);
                  }}
                >
                  {t('add_data', 'Tambah Data')}
                </button>
              )}
              <DownloadDropdown
                filenameBase='barang'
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
          getRowId={(r: ItemRow) => r.pkid}
          stickyHeader
          maxHeightClassName='max-h-[60vh]'
          pageSize={10}
          pageSizeOptions={[10, 20, 50, 0]}
          onRowClick={(row: ItemRow) => {
            setSelected(row);
            setDraft(makeDraftFromRow(row));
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
        onDelete={canDelete ? () => setOpenConfirmDelete(true) : undefined}
        onEdit={
          canUpdate
            ? () => {
                if (!selected) return;
                setOpenDetail(false);
                setOpenEdit(true);
              }
            : undefined
        }
      />

      {/* ---------- Add Modal ---------- */}
      <Modal
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        title={t('add_data', 'Tambah Data')}
      >
        {renderFormFields()}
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
            disabled={!canSave}
          >
            {t('save', 'Simpan')}
          </button>
        </div>
      </Modal>

      {/* ---------- Edit Modal ---------- */}
      <Modal
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        title={
          selected ? `${selected.code} - ${selected.name}` : t('edit', 'Edit')
        }
      >
        {renderFormFields()}
        <div className='mt-5 flex items-center justify-between gap-2'>
          {canDelete && (
            <button
              type='button'
              className='kop-btn kop-btn-danger'
              onClick={() => setOpenConfirmDelete(true)}
            >
              {t('delete', 'Hapus')}
            </button>
          )}
          <div className='flex items-center gap-2 ml-auto'>
            <button
              type='button'
              className='kop-btn kop-btn-ghost'
              onClick={() => setOpenEdit(false)}
            >
              {t('cancel', 'Batal')}
            </button>
            <button
              type='button'
              className='kop-btn kop-btn-primary'
              onClick={onSubmitEdit}
              disabled={!canSave}
            >
              {t('save', 'Simpan')}
            </button>
          </div>
        </div>
      </Modal>

      {/* ---------- Confirm Delete ---------- */}
      <ConfirmDialog
        open={openConfirmDelete}
        title={t('confirmation', 'Konfirmasi')}
        message={t('delete_confirmation', 'Apakah Anda yakin ingin menghapus data ini?')}
        onCancel={() => setOpenConfirmDelete(false)}
        onConfirm={onConfirmDelete}
      />
    </div>
  );
};

export default ComponentsAllItems;
