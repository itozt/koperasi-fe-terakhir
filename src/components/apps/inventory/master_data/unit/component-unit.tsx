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

import { useGetAllUnit } from '@/hooks/inventory/master_data/unit/useGetAllUnit';
import { useCreateUnit } from '@/hooks/inventory/master_data/unit/useCreateUnit';
import { useUpdateUnit } from '@/hooks/inventory/master_data/unit/useUpdateUnit';
import { useDeleteUnit } from '@/hooks/inventory/master_data/unit/useDeleteUnit';
import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';

import {
  getCanCreateAllByRouter,
  getCanDeleteAllByRouter,
  getCanUpdateAllByRouter,
} from '@/constant/access_helper';
import {
  UnitProperty,
  UnitInitialState,
  UnitCreatePayload,
} from '@/helpers/utils/inventory/master_data/unit/unit';

/* ------------------------------------------------------------------ */
/*  helpers                                                           */
/* ------------------------------------------------------------------ */

const UI_SEARCH_KEY = 'koperasi.ui.inventory.units.searchKey.v1';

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
  row: UnitProperty,
  query: string,
  searchKey: string,
) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const keys = searchKey
    ? [searchKey]
    : [
        'code',
        'name',
        'symbol',
        'category',
        'description',
        'base_unit',
        'conversion_factor',
        'status',
      ];
  return keys.some((k) =>
    toText((row as Record<string, unknown>)[k]).toLowerCase().includes(q),
  );
}

/* ------------------------------------------------------------------ */
/*  component                                                         */
/* ------------------------------------------------------------------ */

const ComponentsUnit = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  /* ---- backend hooks ---- */
  const { data: listData, isLoading } = useGetAllUnit();
  const createMutation = useCreateUnit();
  const updateMutation = useUpdateUnit();
  const deleteMutation = useDeleteUnit();

  /* ---- RBAC ---- */
  const canCreate = getCanCreateAllByRouter('Unit');
  const canUpdate = getCanUpdateAllByRouter('Unit');
  const canDelete = getCanDeleteAllByRouter('Unit');

  /* ---- local state ---- */
  const [query, setQuery] = useState('');
  const [searchKey, setSearchKey] = useState(() =>
    loadString(UI_SEARCH_KEY, ''),
  );
  const [selected, setSelected] = useState<UnitProperty | null>(null);
  const [openAdd, setOpenAdd] = useState(false);
  const [openDetail, setOpenDetail] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [draft, setDraft] = useState<UnitProperty>({ ...UnitInitialState });

  /* ---- derived data ---- */
  const rows: UnitProperty[] = useMemo(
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
    const baseUnits = rows.filter((r) => r.base_unit).length;
    return { total, active, inactive, baseUnits };
  }, [rows]);

  /* ---- columns ---- */
  const allColumns: Array<TableColumn<UnitProperty>> = useMemo(
    () => [
      { key: 'code', label: t('code'), className: 'min-w-[160px]' },
      { key: 'name', label: t('name'), className: 'min-w-[220px]' },
      { key: 'symbol', label: t('symbol'), className: 'min-w-[120px]' },
      { key: 'category', label: t('category'), className: 'min-w-[180px]' },
      {
        key: 'conversion_factor',
        label: t('conversion_factor'),
        className: 'min-w-[180px]',
      },
      {
        key: 'base_unit',
        label: t('base_unit'),
        className: 'min-w-[140px]',
        render: (r: UnitProperty) =>
          r.base_unit ? t('yes') : t('no'),
      },
      {
        key: 'description',
        label: t('description'),
        className: 'min-w-[260px]',
      },
      {
        key: 'status',
        label: t('status'),
        className: 'min-w-[120px]',
        render: (r: UnitProperty) =>
          r.status ? t('status_active') : t('status_inactive'),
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
        exportColumns.map((c) => {
          if (c.key === 'status')
            return r.status ? t('status_active') : t('status_inactive');
          if (c.key === 'base_unit')
            return r.base_unit ? t('yes') : t('no');
          return (r as Record<string, unknown>)?.[c.key] ?? '';
        }),
      ),
    [filtered, exportColumns, t],
  );

  /* ---- handlers ---- */
  function onSearchKeyChange(next: string) {
    setSearchKey(next);
    saveString(UI_SEARCH_KEY, next);
  }

  function refetchData() {
    queryClient.invalidateQueries({ queryKey: ['listUnit'] });
  }

  async function onSubmitAdd() {
    try {
      const payload: UnitCreatePayload = {
        code: draft.code || `UNIT-${Date.now()}`,
        name: draft.name,
        description: draft.description ?? '',
        symbol: draft.symbol || draft.name.slice(0, 3).toUpperCase(),
        conversion_factor: Number(draft.conversion_factor) || 1,
        base_unit: Boolean(draft.base_unit),
        category: draft.category,
        status: Boolean(draft.status),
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
      const payload: UnitCreatePayload = {
        code: cleaned.code,
        name: cleaned.name,
        description: cleaned.description ?? '',
        symbol: cleaned.symbol,
        conversion_factor: Number(cleaned.conversion_factor) || 1,
        base_unit: Boolean(cleaned.base_unit),
        category: cleaned.category,
        status: Boolean(cleaned.status),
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
  const f = (key: keyof UnitProperty) => String(draft[key] ?? '');
  const set = (key: keyof UnitProperty) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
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
        title={t('unit_management')}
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
          {
            label: t('base_unit'),
            value: report.baseUnits,
            color: 'var(--subjudul-laporan-blue)',
          },
        ]}
      />

      {/* ---------- List Panel ---------- */}
      <div className='bg-panel border border-stroke rounded-xl p-2.5 space-y-2.5'>
        <ListToolbar
          title={t('unit_management')}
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
                    setDraft({ ...UnitInitialState });
                    setOpenAdd(true);
                  }}
                >
                  {t('add_data')}
                </button>
              )}
              <DownloadDropdown
                filenameBase='satuan-item'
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
          getRowId={(r: UnitProperty) =>
            (r as Record<string, unknown>).pkid as number ?? 0
          }
          stickyHeader
          maxHeightClassName='max-h-[60vh]'
          pageSize={10}
          pageSizeOptions={[10, 20, 50, 0]}
          onRowClick={(row: UnitProperty) => {
            setSelected(row);
            setDraft({
              code: row.code,
              name: row.name,
              description: row.description ?? '',
              symbol: row.symbol,
              conversion_factor: row.conversion_factor ?? 1,
              base_unit: Boolean(row.base_unit),
              category: row.category ?? '',
              status: row.status,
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
          <div>
            <div className='text-xs mb-1'>{t('symbol')}</div>
            <input
              className='form-control form-control-sm'
              value={f('symbol')}
              onChange={set('symbol')}
            />
          </div>
          <div>
            <div className='text-xs mb-1'>{t('category')}</div>
            <input
              className='form-control form-control-sm'
              value={f('category')}
              onChange={set('category')}
            />
          </div>
          <div>
            <div className='text-xs mb-1'>{t('conversion_factor')}</div>
            <input
              className='form-control form-control-sm'
              inputMode='decimal'
              value={String(draft.conversion_factor ?? 1)}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  conversion_factor: Number(e.target.value),
                }))
              }
            />
          </div>
          <div className='flex items-center gap-2'>
            <input
              type='checkbox'
              checked={Boolean(draft.base_unit)}
              onChange={(e) =>
                setDraft((p) => ({ ...p, base_unit: e.target.checked }))
              }
            />
            <span className='text-sm'>{t('base_unit')}</span>
          </div>
          <div>
            <div className='text-xs mb-1'>{t('description')}</div>
            <input
              className='form-control form-control-sm'
              value={f('description')}
              onChange={set('description')}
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
            <span className='text-sm'>{t('status_active')}</span>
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
            disabled={!draft.name || !draft.category}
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
          <div>
            <div className='text-xs mb-1'>{t('symbol')}</div>
            <input
              className='form-control form-control-sm'
              value={f('symbol')}
              onChange={set('symbol')}
            />
          </div>
          <div>
            <div className='text-xs mb-1'>{t('category')}</div>
            <input
              className='form-control form-control-sm'
              value={f('category')}
              onChange={set('category')}
            />
          </div>
          <div>
            <div className='text-xs mb-1'>{t('conversion_factor')}</div>
            <input
              className='form-control form-control-sm'
              inputMode='decimal'
              value={String(draft.conversion_factor ?? 1)}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  conversion_factor: Number(e.target.value),
                }))
              }
            />
          </div>
          <div className='flex items-center gap-2'>
            <input
              type='checkbox'
              checked={Boolean(draft.base_unit)}
              onChange={(e) =>
                setDraft((p) => ({ ...p, base_unit: e.target.checked }))
              }
            />
            <span className='text-sm'>{t('base_unit')}</span>
          </div>
          <div>
            <div className='text-xs mb-1'>{t('description')}</div>
            <input
              className='form-control form-control-sm'
              value={f('description')}
              onChange={set('description')}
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
            <span className='text-sm'>{t('status_active')}</span>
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
              disabled={!draft.name || !draft.category}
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

export default ComponentsUnit;
