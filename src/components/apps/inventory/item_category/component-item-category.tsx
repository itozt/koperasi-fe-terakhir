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

import { useGetAllItemCategory } from '@/hooks/inventory/items/item/useGetAllItemCategory';
import { useCreateItemCategory } from '@/hooks/inventory/items/item/useCreateItemCategory';
import { useUpdateItemCategory } from '@/hooks/inventory/items/item/useUpdateItemCategory';
import { useDeleteItemCategory } from '@/hooks/inventory/items/item/useDeleteItemCategory';
import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';

import {
  getCanCreateAllByRouter,
  getCanDeleteAllByRouter,
  getCanUpdateAllByRouter,
} from '@/constant/access_helper';
import {
  ItemCategoryProperty,
  itemCategoryInitialState,
} from '@/helpers/utils/inventory/inventory_item_category';

/* ------------------------------------------------------------------ */
/*  helpers                                                           */
/* ------------------------------------------------------------------ */

const UI_SEARCH_KEY = 'koperasi.ui.inventory.itemCategory.searchKey.v1';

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
  row: ItemCategoryProperty,
  query: string,
  searchKey: string,
) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const keys = searchKey
    ? [searchKey]
    : ['code', 'name', 'description'];
  return keys.some((k) =>
    toText((row as Record<string, unknown>)[k]).toLowerCase().includes(q),
  );
}

/* ------------------------------------------------------------------ */
/*  component                                                         */
/* ------------------------------------------------------------------ */

const ComponentItemCategory = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  /* ---- backend hooks ---- */
  const { data: listData, isLoading } = useGetAllItemCategory();
  const createMutation = useCreateItemCategory();
  const updateMutation = useUpdateItemCategory();
  const deleteMutation = useDeleteItemCategory();

  /* ---- RBAC ---- */
  const canCreate = getCanCreateAllByRouter('ItemCategory');
  const canUpdate = getCanUpdateAllByRouter('ItemCategory');
  const canDelete = getCanDeleteAllByRouter('ItemCategory');

  /* ---- local state ---- */
  const [query, setQuery] = useState('');
  const [searchKey, setSearchKey] = useState(() =>
    loadString(UI_SEARCH_KEY, ''),
  );
  const [selected, setSelected] = useState<ItemCategoryProperty | null>(null);
  const [openAdd, setOpenAdd] = useState(false);
  const [openDetail, setOpenDetail] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [draft, setDraft] = useState<ItemCategoryProperty>({
    ...itemCategoryInitialState,
  });

  /* ---- derived data ---- */
  const rows: ItemCategoryProperty[] = useMemo(
    () => (Array.isArray(listData) ? listData : []),
    [listData],
  );
  const filtered = useMemo(
    () => rows.filter((r) => matchQuery(r, query, searchKey)),
    [rows, query, searchKey],
  );
  const report = useMemo(() => {
    const total = rows.length;
    return { total };
  }, [rows]);

  /* ---- columns ---- */
  const allColumns: Array<TableColumn<ItemCategoryProperty>> = useMemo(
    () => [
      { key: 'code', label: t('code'), className: 'min-w-[160px]' },
      { key: 'name', label: t('name'), className: 'min-w-[220px]' },
      {
        key: 'description',
        label: t('description'),
        className: 'min-w-[300px]',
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
          (r as Record<string, unknown>)?.[c.key] ?? '',
        ),
      ),
    [filtered, exportColumns],
  );

  /* ---- handlers ---- */
  function onSearchKeyChange(next: string) {
    setSearchKey(next);
    saveString(UI_SEARCH_KEY, next);
  }

  function refetchData() {
    queryClient.invalidateQueries({ queryKey: ['listItemCategory'] });
  }

  async function onSubmitAdd() {
    try {
      const payload: ItemCategoryProperty = {
        code: draft.code || `CAT-${Date.now()}`,
        name: draft.name,
        description: draft.description ?? '',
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
    if (!selected) return;
    try {
      const cleaned = deleteBaseAttributes({ ...draft });
      const payload: ItemCategoryProperty = {
        code: cleaned.code,
        name: cleaned.name,
        description: cleaned.description ?? '',
      };
      await updateMutation.mutateAsync({
        pkid: (selected as Record<string, unknown>).pkid as string | number,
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
    if (!selected) return;
    try {
      await deleteMutation.mutateAsync(
        (selected as Record<string, unknown>).pkid as string | number,
      );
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

  /* ---- form helpers ---- */
  const f = (key: keyof ItemCategoryProperty) => String(draft[key] ?? '');
  const set = (key: keyof ItemCategoryProperty) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => setDraft((p) => ({ ...p, [key]: e.target.value }));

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
          : String((selected as Record<string, unknown>)?.[c.key] ?? '-'),
      }));
  }, [allColumns, selected]);

  /* ================================================================ */
  /*  RENDER                                                          */
  /* ================================================================ */

  return (
    <div className='pt-[5px] p-2 md:p-3 space-y-2'>
      {/* ---------- Report Panel ---------- */}
      <ReportPanel
        title={t('item_category_management')}
        items={[
          {
            label: t('total'),
            value: report.total,
            color: 'var(--subjudul-laporan-blue)',
          },
        ]}
      />

      {/* ---------- List Panel ---------- */}
      <div className='bg-panel border border-stroke rounded-xl p-2.5 space-y-2.5'>
        <ListToolbar
          title={t('item_category_management')}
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
                    setDraft({ ...itemCategoryInitialState });
                    setOpenAdd(true);
                  }}
                >
                  {t('add_data')}
                </button>
              )}
              <DownloadDropdown
                filenameBase='kategori-barang'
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
          getRowId={(r: ItemCategoryProperty) =>
            (r as Record<string, unknown>).pkid as number ?? 0
          }
          stickyHeader
          maxHeightClassName='max-h-[60vh]'
          pageSize={10}
          pageSizeOptions={[10, 20, 50, 0]}
          onRowClick={(row: ItemCategoryProperty) => {
            setSelected(row);
            setDraft({
              code: row.code,
              name: row.name,
              description: row.description ?? '',
            });
            setOpenDetail(true);
          }}
        />
      </div>

      {/* ---------- Detail Modal ---------- */}
      <DetailDataModal
        open={openDetail}
        title={t('detail')}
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
        fields={detailFields}
      />

      {/* ---------- Add Modal ---------- */}
      <Modal
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        title={t('add_data')}
      >
        <div className='grid grid-cols-1 md:grid-cols-2 gap-2'>
          <div>
            <div className='text-xs mb-1'>{t('code')}</div>
            <input
              className='form-control form-control-sm'
              value={f('code')}
              onChange={set('code')}
            />
          </div>
          <div>
            <div className='text-xs mb-1'>{t('name')}</div>
            <input
              className='form-control form-control-sm'
              value={f('name')}
              onChange={set('name')}
            />
          </div>
          <div className='col-span-full'>
            <div className='text-xs mb-1'>{t('description')}</div>
            <textarea
              className='form-control form-control-sm'
              rows={3}
              value={f('description')}
              onChange={set('description')}
            />
          </div>
        </div>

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
            disabled={!draft.name}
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
      >
        <div className='grid grid-cols-1 md:grid-cols-2 gap-2'>
          <div>
            <div className='text-xs mb-1'>{t('code')}</div>
            <input
              className='form-control form-control-sm'
              value={f('code')}
              onChange={set('code')}
            />
          </div>
          <div>
            <div className='text-xs mb-1'>{t('name')}</div>
            <input
              className='form-control form-control-sm'
              value={f('name')}
              onChange={set('name')}
            />
          </div>
          <div className='col-span-full'>
            <div className='text-xs mb-1'>{t('description')}</div>
            <textarea
              className='form-control form-control-sm'
              rows={3}
              value={f('description')}
              onChange={set('description')}
            />
          </div>
        </div>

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
              disabled={!draft.name}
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

export default ComponentItemCategory;
