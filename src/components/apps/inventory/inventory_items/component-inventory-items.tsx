'use client';

import React, { useMemo, useState } from 'react';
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

import { useGetAllItem } from '@/hooks/inventory/items/item/useGetAllItem';
import { useCreateItem } from '@/hooks/inventory/items/item/useCreateItem';
import { useUpdateItem } from '@/hooks/inventory/items/item/useUpdateItem';
import { useDeleteItem } from '@/hooks/inventory/items/item/useDeleteItem';
import { useGetAllCategories } from '@/hooks/inventory/items/useGetAllCategories';
import { useGetAllUnits } from '@/hooks/inventory/items/useGetAllUnits';
import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';

import {
  getCanCreateAllByRouter,
  getCanDeleteAllByRouter,
  getCanUpdateAllByRouter,
} from '@/constant/access_helper';
import {
  ItemProperty,
  ItemCreatePayload,
  itemInitialState,
} from '@/helpers/utils/inventory/item/item';

/* ------------------------------------------------------------------ */
/*  helpers                                                           */
/* ------------------------------------------------------------------ */

type Option = { value: number; label: string };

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

function matchQuery(
  row: ItemProperty,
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
        'name',
        'sku',
        'barcode',
        'currency_code',
        'item_category_pkid',
        'unit_pkid',
        'status',
      ];
  return keys.some((k) =>
    toText((row as unknown as Record<string, unknown>)[k]).toLowerCase().includes(q),
  );
}

/* ------------------------------------------------------------------ */
/*  component                                                         */
/* ------------------------------------------------------------------ */

const ComponentsInventoryItems = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  /* ---- backend hooks ---- */
  const { data: listData, isLoading } = useGetAllItem();
  const { data: categories } = useGetAllCategories();
  const { data: units } = useGetAllUnits();
  const createMutation = useCreateItem();
  const updateMutation = useUpdateItem();
  const deleteMutation = useDeleteItem();

  /* ---- RBAC ---- */
  const canCreate = getCanCreateAllByRouter('Inventory Items');
  const canUpdate = getCanUpdateAllByRouter('Inventory Items');
  const canDelete = getCanDeleteAllByRouter('Inventory Items');

  /* ---- dropdown options ---- */
  const categoryOptions = useMemo<Option[]>(
    () =>
      Array.isArray(categories)
        ? categories.map((c: Record<string, unknown>) => ({
            value: Number(c.pkid ?? c.id),
            label: `${c.code ?? ''} - ${c.name ?? ''}`,
          }))
        : [],
    [categories],
  );
  const unitOptions = useMemo<Option[]>(
    () =>
      Array.isArray(units)
        ? units.map((u: Record<string, unknown>) => ({
            value: Number(u.pkid ?? u.id),
            label: `${u.code ?? ''} - ${u.name ?? ''}`,
          }))
        : [],
    [units],
  );

  const categoryMap = useMemo(
    () => new Map<number, string>(categoryOptions.map((o) => [o.value, o.label])),
    [categoryOptions],
  );
  const unitMap = useMemo(
    () => new Map<number, string>(unitOptions.map((o) => [o.value, o.label])),
    [unitOptions],
  );

  /* ---- local state ---- */
  const [query, setQuery] = useState('');
  const [searchKey, setSearchKey] = useState(() =>
    loadString(UI_SEARCH_KEY, ''),
  );
  const [selected, setSelected] = useState<ItemProperty | null>(null);
  const [openAdd, setOpenAdd] = useState(false);
  const [openDetail, setOpenDetail] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [draft, setDraft] = useState<ItemProperty>({ ...itemInitialState });

  /* ---- derived data ---- */
  const rows: ItemProperty[] = useMemo(
    () => (Array.isArray(listData) ? listData : []),
    [listData],
  );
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
  const allColumns: Array<TableColumn<ItemProperty>> = useMemo(
    () => [
      { key: 'pkid', label: 'ID', className: 'min-w-[90px]' },
      { key: 'code', label: 'Code', className: 'min-w-[160px]' },
      { key: 'name', label: 'Name', className: 'min-w-[240px]' },
      {
        key: 'item_category_pkid',
        label: 'Category',
        className: 'min-w-[240px]',
        render: (r: ItemProperty) =>
          categoryMap.get(Number(r.item_category_pkid)) ??
          String(r.item_category_pkid ?? '-'),
      },
      {
        key: 'unit_pkid',
        label: 'Unit',
        className: 'min-w-[220px]',
        render: (r: ItemProperty) =>
          unitMap.get(Number(r.unit_pkid)) ??
          String(r.unit_pkid ?? '-'),
      },
      { key: 'currency_code', label: 'Currency', className: 'min-w-[120px]' },
      {
        key: 'purchase_price',
        label: 'Purchase Price',
        className: 'min-w-[160px]',
      },
      {
        key: 'selling_price',
        label: 'Selling Price',
        className: 'min-w-[160px]',
      },
      { key: 'sku', label: 'SKU', className: 'min-w-[160px]' },
      { key: 'barcode', label: 'Barcode', className: 'min-w-[180px]' },
      { key: 'weight', label: 'Weight', className: 'min-w-[140px]' },
      { key: 'dimensions', label: 'Dimensions', className: 'min-w-[160px]' },
      {
        key: 'description',
        label: 'Description',
        className: 'min-w-[260px]',
      },
      {
        key: 'status',
        label: 'Status',
        className: 'min-w-[120px]',
        render: (r: ItemProperty) =>
          r.status ? t('status_active') : t('status_inactive'),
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
          if (c.key === 'status')
            return r.status ? t('status_active') : t('status_inactive');
          if (c.key === 'item_category_pkid')
            return (
              categoryMap.get(Number(r.item_category_pkid)) ??
              r.item_category_pkid
            );
          if (c.key === 'unit_pkid')
            return unitMap.get(Number(r.unit_pkid)) ?? r.unit_pkid;
          return (r as unknown as Record<string, unknown>)?.[c.key] ?? '';
        }),
      ),
    [filtered, exportColumns, t, categoryMap, unitMap],
  );

  /* ---- handlers ---- */
  function onSearchKeyChange(next: string) {
    setSearchKey(next);
    saveString(UI_SEARCH_KEY, next);
  }

  function refetchData() {
    queryClient.invalidateQueries({ queryKey: ['listItem'] });
  }

  async function onSubmitAdd() {
    try {
      const payload: ItemCreatePayload = {
        code: draft.code || `ITEM-${Date.now()}`,
        item_category_id: Number(draft.item_category_pkid) || 0,
        unit_id: Number(draft.unit_pkid) || 0,
        tax_id: draft.tax_pkid ? Number(draft.tax_pkid) : null,
        currency_code: draft.currency_code,
        name: draft.name,
        purchase_price: Number(draft.purchase_price) || 0,
        selling_price: Number(draft.selling_price) || 0,
        description: draft.description ?? '',
        status: Boolean(draft.status),
        sku: draft.sku ?? '',
        barcode: draft.barcode ?? '',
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
      const payload: ItemCreatePayload = {
        code: draft.code,
        item_category_id: Number(draft.item_category_pkid) || 0,
        unit_id: Number(draft.unit_pkid) || 0,
        tax_id: draft.tax_pkid ? Number(draft.tax_pkid) : null,
        currency_code: draft.currency_code,
        name: draft.name,
        purchase_price: Number(draft.purchase_price) || 0,
        selling_price: Number(draft.selling_price) || 0,
        description: draft.description ?? '',
        status: Boolean(draft.status),
        sku: draft.sku ?? '',
        barcode: draft.barcode ?? '',
        weight: Number(draft.weight) || 0,
        dimensions: Number(draft.dimensions) || 0,
      };
      await updateMutation.mutateAsync({
        pkid: selected.pkid,
        data: payload,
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
      .map((c) => ({
        key: String(c.key),
        label: c.label,
        value: c.render
          ? c.render(selected)
          : String((selected as unknown as Record<string, unknown>)?.[c.key] ?? '-'),
      }));
  }, [allColumns, selected]);

  const canSave =
    Boolean(draft.name) &&
    Number(draft.item_category_pkid) > 0 &&
    Number(draft.unit_pkid) > 0 &&
    Boolean(draft.currency_code);

  /* ================================================================ */
  /*  RENDER                                                          */
  /* ================================================================ */

  /* ---- shared form fields ---- */
  const renderFormFields = () => (
    <div className='grid grid-cols-1 md:grid-cols-2 gap-2'>
      <div>
        <div className='text-xs mb-1 text-font-teks-tipis'>Code</div>
        <input
          className='form-control form-control-sm'
          value={String(draft.code ?? '')}
          onChange={(e) => setDraft((p) => ({ ...p, code: e.target.value }))}
        />
      </div>
      <div>
        <div className='text-xs mb-1 text-font-teks-tipis'>Currency</div>
        <input
          className='form-control form-control-sm'
          value={String(draft.currency_code ?? '')}
          onChange={(e) =>
            setDraft((p) => ({ ...p, currency_code: e.target.value }))
          }
        />
      </div>
      <div>
        <div className='text-xs mb-1 text-font-teks-tipis'>Name</div>
        <input
          className='form-control form-control-sm'
          value={String(draft.name ?? '')}
          onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
        />
      </div>

      <div>
        <div className='text-xs mb-1 text-font-teks-tipis'>Category</div>
        <select
          className='form-control form-control-sm'
          value={String(draft.item_category_pkid || '')}
          onChange={(e) =>
            setDraft((p) => ({
              ...p,
              item_category_pkid: Number(e.target.value),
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
          value={String(draft.unit_pkid || '')}
          onChange={(e) =>
            setDraft((p) => ({
              ...p,
              unit_pkid: Number(e.target.value),
            }))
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
          value={String(draft.sku ?? '')}
          onChange={(e) => setDraft((p) => ({ ...p, sku: e.target.value }))}
        />
      </div>
      <div>
        <div className='text-xs mb-1 text-font-teks-tipis'>Barcode</div>
        <input
          className='form-control form-control-sm'
          value={String(draft.barcode ?? '')}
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
          value={String(draft.description ?? '')}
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

  return (
    <div className='pt-[5px] p-2 md:p-3 space-y-2'>
      {/* ---------- Report Panel ---------- */}
      <ReportPanel
        title={t('items_management')}
        items={[
          {
            label: t('total'),
            value: report.total,
            color: 'var(--subjudul-laporan-blue)',
          },
          {
            label: t('status_active'),
            value: report.active,
            color: 'var(--subjudul-laporan-green)',
          },
          {
            label: t('status_inactive'),
            value: report.inactive,
            color: 'var(--subjudul-laporan-red)',
          },
        ]}
      />

      {/* ---------- List Panel ---------- */}
      <div className='bg-panel border border-stroke rounded-xl p-2.5 space-y-2.5'>
        <ListToolbar
          title={t('items_management')}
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
                      ...itemInitialState,
                      item_category_pkid: categoryOptions[0]?.value ?? null,
                      unit_pkid: unitOptions[0]?.value ?? null,
                    });
                    setOpenAdd(true);
                  }}
                >
                  {t('add_data')}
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
          <div className='text-sm text-font-teks-tipis'>{t('loading')}</div>
        ) : null}

        <DataTable
          columns={allColumns}
          visibleKeys={visibleKeys}
          rows={filtered}
          getRowId={(r: ItemProperty) => r.pkid ?? 0}
          stickyHeader
          maxHeightClassName='max-h-[60vh]'
          pageSize={10}
          pageSizeOptions={[10, 20, 50, 0]}
          onRowClick={(row: ItemProperty) => {
            setSelected(row);
            setDraft({
              code: row.code,
              item_category_pkid: row.item_category_pkid,
              unit_pkid: row.unit_pkid,
              tax_pkid: row.tax_pkid ?? null,
              currency_code: row.currency_code,
              name: row.name,
              purchase_price: row.purchase_price,
              selling_price: row.selling_price,
              description: row.description ?? '',
              status: row.status,
              sku: row.sku ?? '',
              barcode: row.barcode ?? '',
              weight: row.weight ?? 0,
              dimensions: row.dimensions ?? 0,
            });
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
        widthClassName='max-w-xl'
      />

      {/* ---------- Add Modal ---------- */}
      <Modal
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        title={t('add_data')}
        widthClassName='max-w-xl'
      >
        {renderFormFields()}
        <div className='mt-5 flex items-center justify-end gap-2'>
          <button
            type='button'
            className='kop-btn kop-btn-ghost'
            onClick={() => setOpenAdd(false)}
          >
            {t('cancel')}
          </button>
          <button
            type='button'
            className='kop-btn kop-btn-primary'
            onClick={onSubmitAdd}
            disabled={!canSave}
          >
            {t('save')}
          </button>
        </div>
      </Modal>

      {/* ---------- Edit Modal ---------- */}
      <Modal
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        title={
          selected
            ? `${selected.code} - ${selected.name}`
            : t('edit')
        }
        widthClassName='max-w-xl'
      >
        {renderFormFields()}
        <div className='mt-5 flex items-center justify-between gap-2'>
          {canDelete && (
            <button
              type='button'
              className='kop-btn kop-btn-danger'
              onClick={() => setOpenConfirmDelete(true)}
            >
              {t('delete')}
            </button>
          )}
          <div className='flex items-center gap-2'>
            <button
              type='button'
              className='kop-btn kop-btn-ghost'
              onClick={() => setOpenEdit(false)}
            >
              {t('cancel')}
            </button>
            <button
              type='button'
              className='kop-btn kop-btn-primary'
              onClick={onSubmitEdit}
              disabled={!canSave}
            >
              {t('save')}
            </button>
          </div>
        </div>
      </Modal>

      {/* ---------- Confirm Delete ---------- */}
      <ConfirmDialog
        open={openConfirmDelete}
        title={t('confirmation')}
        message={t('delete_confirmation')}
        onCancel={() => setOpenConfirmDelete(false)}
        onConfirm={onConfirmDelete}
      />
    </div>
  );
};

export default ComponentsInventoryItems;
