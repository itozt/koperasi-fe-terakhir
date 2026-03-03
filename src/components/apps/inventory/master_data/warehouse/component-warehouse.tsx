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

import { useGetAllWarehouse } from '@/hooks/inventory/master_data/warehouse/useGetAllWarehouse';
import { useCreateWarehouse } from '@/hooks/inventory/master_data/warehouse/useCreateWarehouse';
import { useUpdateWarehouse } from '@/hooks/inventory/master_data/warehouse/useUpdateWarehouse';
import { useDeleteWarehouse } from '@/hooks/inventory/master_data/warehouse/useDeleteWarehouse';
import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';

import {
  getCanCreateAllByRouter,
  getCanDeleteAllByRouter,
  getCanUpdateAllByRouter,
} from '@/constant/access_helper';
import {
  WarehouseProperty,
  WarehouseInitialState,
} from '@/helpers/utils/inventory/master_data/warehouse/warehouse';

/* ------------------------------------------------------------------ */
/*  helpers                                                           */
/* ------------------------------------------------------------------ */

const UI_SEARCH_KEY = 'koperasi.ui.inventory.warehouses.searchKey.v1';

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
  row: WarehouseProperty,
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
        'address',
        'city',
        'state',
        'country',
        'postal_code',
        'contact_number',
        'status',
      ];
  return keys.some((k) =>
    toText((row as Record<string, unknown>)[k]).toLowerCase().includes(q),
  );
}

/* ------------------------------------------------------------------ */
/*  component                                                         */
/* ------------------------------------------------------------------ */

const ComponentsWarehouse = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  /* ---- backend hooks ---- */
  const { data: listData, isLoading } = useGetAllWarehouse();
  const createMutation = useCreateWarehouse();
  const updateMutation = useUpdateWarehouse();
  const deleteMutation = useDeleteWarehouse();

  /* ---- RBAC ---- */
  const canCreate = getCanCreateAllByRouter('Inventory Warehouse');
  const canUpdate = getCanUpdateAllByRouter('Inventory Warehouse');
  const canDelete = getCanDeleteAllByRouter('Inventory Warehouse');

  /* ---- local state ---- */
  const [query, setQuery] = useState('');
  const [searchKey, setSearchKey] = useState(() =>
    loadString(UI_SEARCH_KEY, ''),
  );
  const [selected, setSelected] = useState<WarehouseProperty | null>(null);
  const [openAdd, setOpenAdd] = useState(false);
  const [openDetail, setOpenDetail] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [draft, setDraft] = useState<WarehouseProperty>({
    ...WarehouseInitialState,
  });

  /* ---- derived data ---- */
  const rows: WarehouseProperty[] = useMemo(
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
  const allColumns: Array<TableColumn<WarehouseProperty>> = useMemo(
    () => [
      { key: 'pkid', label: 'ID', className: 'min-w-[90px]' },
      { key: 'code', label: 'Code', className: 'min-w-[160px]' },
      { key: 'name', label: 'Name', className: 'min-w-[220px]' },
      { key: 'address', label: 'Address', className: 'min-w-[260px]' },
      { key: 'city', label: 'City', className: 'min-w-[160px]' },
      { key: 'state', label: 'State', className: 'min-w-[160px]' },
      { key: 'country', label: 'Country', className: 'min-w-[160px]' },
      {
        key: 'postal_code',
        label: 'Postal Code',
        className: 'min-w-[140px]',
      },
      {
        key: 'contact_number',
        label: 'Contact Number',
        className: 'min-w-[180px]',
      },
      {
        key: 'status',
        label: 'Status',
        className: 'min-w-[120px]',
        render: (r: WarehouseProperty) =>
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
    queryClient.invalidateQueries({ queryKey: ['listWarehouse'] });
  }

  async function onSubmitAdd() {
    try {
      await createMutation.mutateAsync({
        ...draft,
        code: draft.code || `WH-${Date.now()}`,
        status: Boolean(draft.status),
      });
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
      const cleaned = deleteBaseAttributes({ ...draft });
      await updateMutation.mutateAsync({
        pkid: selected.pkid,
        data: cleaned,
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

  /* ---- form helpers ---- */
  const f = (key: keyof WarehouseProperty) =>
    String(draft[key] ?? '');
  const set = (key: keyof WarehouseProperty) => (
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
          : ((selected as Record<string, unknown>)?.[c.key] ?? '-'),
      }));
  }, [allColumns, selected]);

  /* ================================================================ */
  /*  RENDER                                                          */
  /* ================================================================ */

  return (
    <div className='pt-[5px] p-2 md:p-3 space-y-2'>
      {/* ---------- Report Panel ---------- */}
      <ReportPanel
        title={t('warehouse_management')}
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
          title={t('warehouse_management')}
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
                    setDraft({ ...WarehouseInitialState });
                    setOpenAdd(true);
                  }}
                >
                  {t('add_data')}
                </button>
              )}
              <DownloadDropdown
                filenameBase='gudang'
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
          getRowId={(r: WarehouseProperty) => r.pkid ?? 0}
          stickyHeader
          maxHeightClassName='max-h-[60vh]'
          pageSize={10}
          pageSizeOptions={[10, 20, 50, 0]}
          onRowClick={(row: WarehouseProperty) => {
            setSelected(row);
            setDraft({
              code: row.code,
              name: row.name,
              address: row.address ?? '',
              city: row.city ?? '',
              state: row.state ?? '',
              country: row.country ?? 'Indonesia',
              postal_code: row.postal_code ?? '',
              contact_number: row.contact_number ?? '',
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
        title={t('add_data')}
      >
        <div className='grid grid-cols-1 md:grid-cols-2 gap-2'>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>Code</div>
            <input
              className='form-control form-control-sm'
              value={f('code')}
              onChange={set('code')}
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>Name</div>
            <input
              className='form-control form-control-sm'
              value={f('name')}
              onChange={set('name')}
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>Address</div>
            <input
              className='form-control form-control-sm'
              value={f('address')}
              onChange={set('address')}
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>City</div>
            <input
              className='form-control form-control-sm'
              value={f('city')}
              onChange={set('city')}
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>State</div>
            <input
              className='form-control form-control-sm'
              value={f('state')}
              onChange={set('state')}
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>Country</div>
            <input
              className='form-control form-control-sm'
              value={f('country')}
              onChange={set('country')}
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>
              Postal Code
            </div>
            <input
              className='form-control form-control-sm'
              value={f('postal_code')}
              onChange={set('postal_code')}
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>
              Contact Number
            </div>
            <input
              className='form-control form-control-sm'
              value={f('contact_number')}
              onChange={set('contact_number')}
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
            <div className='text-xs mb-1 text-font-teks-tipis'>Code</div>
            <input
              className='form-control form-control-sm'
              value={f('code')}
              onChange={set('code')}
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>Name</div>
            <input
              className='form-control form-control-sm'
              value={f('name')}
              onChange={set('name')}
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>Address</div>
            <input
              className='form-control form-control-sm'
              value={f('address')}
              onChange={set('address')}
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>City</div>
            <input
              className='form-control form-control-sm'
              value={f('city')}
              onChange={set('city')}
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>State</div>
            <input
              className='form-control form-control-sm'
              value={f('state')}
              onChange={set('state')}
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>Country</div>
            <input
              className='form-control form-control-sm'
              value={f('country')}
              onChange={set('country')}
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>
              Postal Code
            </div>
            <input
              className='form-control form-control-sm'
              value={f('postal_code')}
              onChange={set('postal_code')}
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>
              Contact Number
            </div>
            <input
              className='form-control form-control-sm'
              value={f('contact_number')}
              onChange={set('contact_number')}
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

export default ComponentsWarehouse;
