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

import { useGetAllCustomer } from '@/hooks/sales/customer/useGetAllCustomer';
import { useCreateCustomer } from '@/hooks/sales/customer/useCreateCustomer';
import { useUpdateCustomer } from '@/hooks/sales/customer/useUpdateCustomer';
import { useHardDeleteCustomer } from '@/hooks/sales/customer/useHardDeleteCustomer';
import { useGenerateCSVCustomer } from '@/hooks/sales/customer/useGenerateCSVCustomer';
import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';

import {
  getCanCreateAllByRouter,
  getCanDeleteAllByRouter,
  getCanUpdateAllByRouter,
} from '@/constant/access_helper';
import {
  CustomerProperty,
  customerInitialState,
} from '@/helpers/utils/sales/customer';

/* ------------------------------------------------------------------ */
/*  helpers                                                           */
/* ------------------------------------------------------------------ */

const UI_SEARCH_KEY = 'koperasi.ui.pelanggan.searchKey.v2';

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
  row: CustomerProperty,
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
        'contact_number',
        'email',
        'city',
        'state',
        'country',
      ];
  return keys.some((k) =>
    toText((row as Record<string, unknown>)[k]).toLowerCase().includes(q),
  );
}

/* ------------------------------------------------------------------ */
/*  component                                                         */
/* ------------------------------------------------------------------ */

const ComponentsCustomer = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  /* ---- backend hooks (PRESERVED) ---- */
  const { data: listData, isLoading } = useGetAllCustomer(1, 9999, '');
  const { mutateAsync: createCustomer } = useCreateCustomer();
  const { mutateAsync: updateCustomer } = useUpdateCustomer();
  const { mutateAsync: hardDeleteCustomer } = useHardDeleteCustomer();
  const { generateCSV } = useGenerateCSVCustomer();

  /* ---- RBAC (PRESERVED) ---- */
  const canCreate = getCanCreateAllByRouter('Customer');
  const canUpdate = getCanUpdateAllByRouter('Customer');
  const canDelete = getCanDeleteAllByRouter('Customer');

  /* ---- search / filter ---- */
  const [query, setQuery] = useState('');
  const [searchKey, setSearchKey] = useState(() =>
    loadString(UI_SEARCH_KEY, ''),
  );

  /* ---- modal & selection state ---- */
  const [selected, setSelected] = useState<CustomerProperty | null>(null);
  const [openDetail, setOpenDetail] = useState(false);
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);

  /* ---- draft form ---- */
  const [draft, setDraft] = useState<CustomerProperty>({
    ...customerInitialState,
  });

  /* ---- data processing ---- */
  const rows: CustomerProperty[] = useMemo(
    () => listData?.data ?? [],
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

  /* ---- column definitions (Source visual layout) ---- */
  const allColumns: Array<TableColumn<CustomerProperty>> = useMemo(
    () => [
      { key: 'pkid', label: 'ID', className: 'min-w-[90px]' },
      { key: 'code', label: t('code'), className: 'min-w-[140px]' },
      { key: 'name', label: t('name'), className: 'min-w-[220px]' },
      {
        key: 'contact_number',
        label: 'Kontak',
        className: 'min-w-[180px]',
      },
      { key: 'email', label: 'Email', className: 'min-w-[220px]' },
      {
        key: 'address',
        label: t('address'),
        className: 'min-w-[260px]',
      },
      {
        key: 'postal_code',
        label: 'Kode Pos',
        className: 'min-w-[140px]',
      },
      { key: 'city', label: 'Kota', className: 'min-w-[160px]' },
      { key: 'state', label: 'Provinsi', className: 'min-w-[160px]' },
      { key: 'country', label: 'Negara', className: 'min-w-[160px]' },
      { key: 'npwp', label: 'NPWP', className: 'min-w-[180px]' },
      { key: 'fax_number', label: 'Fax', className: 'min-w-[160px]' },
      { key: 'website', label: 'Website', className: 'min-w-[180px]' },
      {
        key: 'payment_terms',
        label: 'Syarat Pembayaran',
        className: 'min-w-[200px]',
      },
      {
        key: 'customer_type',
        label: 'Tipe Pelanggan',
        className: 'min-w-[180px]',
      },
      {
        key: 'industry',
        label: 'Industri',
        className: 'min-w-[180px]',
      },
      {
        key: 'account_manager',
        label: 'Account Manager',
        className: 'min-w-[200px]',
      },
      {
        key: 'company',
        label: 'Perusahaan',
        className: 'min-w-[200px]',
      },
      {
        key: 'status',
        label: t('status'),
        className: 'min-w-[120px]',
        render: (r) => (r.status ? t('active') : t('inactive')),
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
          if (c.key === 'status')
            return r.status ? t('active') : t('inactive');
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

  const refetchData = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['listCustomer'] });
  }, [queryClient]);

  async function onSubmitAdd() {
    try {
      const payload = { ...draft } as Record<string, unknown>;
      delete payload.pkid;
      await createCustomer(payload as unknown as CustomerProperty);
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
      await updateCustomer({
        pkid: selected.pkid,
        data: payload as unknown as CustomerProperty,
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
      await hardDeleteCustomer(selected.pkid);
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
  const f = (field: keyof CustomerProperty) => String(draft[field] ?? '');

  const set = (field: keyof CustomerProperty, value: string | boolean) =>
    setDraft((p) => ({ ...p, [field]: value }));

  /* ---- render ---- */
  return (
    <div className="p-2 md:p-3 space-y-2">
      {/* ===== Report Panel ===== */}
      <ReportPanel
        title={`Laporan ${t('customer')}`}
        items={[
          {
            label: t('total'),
            value: report.total,
            color: 'var(--subjudul-laporan-blue)',
          },
          {
            label: t('active'),
            value: report.active,
            color: 'var(--subjudul-laporan-green)',
          },
          {
            label: t('inactive'),
            value: report.inactive,
            color: 'var(--subjudul-laporan-red)',
          },
        ]}
      />

      {/* ===== List Panel ===== */}
      <div className="bg-panel border border-stroke rounded-xl p-2.5 space-y-2.5">
        <ListToolbar
          title={`Daftar ${t('customer')}`}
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
                    setDraft({ ...customerInitialState });
                    setOpenAdd(true);
                  }}
                >
                  {t('add')} Data
                </button>
              )}
              <DownloadDropdown
                filenameBase="pelanggan"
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
        onDelete={
          canDelete ? () => setOpenConfirmDelete(true) : undefined
        }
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
              value={f('code')}
              onChange={(e) => set('code', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('name')}</div>
            <input
              className="form-control form-control-sm"
              value={f('name')}
              onChange={(e) => set('name', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Kontak</div>
            <input
              className="form-control form-control-sm"
              value={f('contact_number')}
              onChange={(e) => set('contact_number', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Email</div>
            <input
              className="form-control form-control-sm"
              value={f('email')}
              onChange={(e) => set('email', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('address')}</div>
            <input
              className="form-control form-control-sm"
              value={f('address')}
              onChange={(e) => set('address', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Kode Pos</div>
            <input
              className="form-control form-control-sm"
              value={f('postal_code')}
              onChange={(e) => set('postal_code', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Kota</div>
            <input
              className="form-control form-control-sm"
              value={f('city')}
              onChange={(e) => set('city', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Provinsi</div>
            <input
              className="form-control form-control-sm"
              value={f('state')}
              onChange={(e) => set('state', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Negara</div>
            <input
              className="form-control form-control-sm"
              value={f('country')}
              onChange={(e) => set('country', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">NPWP</div>
            <input
              className="form-control form-control-sm"
              value={f('npwp')}
              onChange={(e) => set('npwp', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Fax</div>
            <input
              className="form-control form-control-sm"
              value={f('fax_number')}
              onChange={(e) => set('fax_number', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Website</div>
            <input
              className="form-control form-control-sm"
              value={f('website')}
              onChange={(e) => set('website', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Syarat Pembayaran</div>
            <input
              className="form-control form-control-sm"
              value={f('payment_terms')}
              onChange={(e) => set('payment_terms', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Tipe Pelanggan</div>
            <input
              className="form-control form-control-sm"
              value={f('customer_type')}
              onChange={(e) => set('customer_type', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Industri</div>
            <input
              className="form-control form-control-sm"
              value={f('industry')}
              onChange={(e) => set('industry', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Account Manager</div>
            <input
              className="form-control form-control-sm"
              value={f('account_manager')}
              onChange={(e) => set('account_manager', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Perusahaan</div>
            <input
              className="form-control form-control-sm"
              value={f('company')}
              onChange={(e) => set('company', e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(draft.status)}
              onChange={(e) => set('status', e.target.checked)}
            />
            <span className="text-sm">{t('active')}</span>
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
            disabled={!draft.name}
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
            ? `${selected.code ?? ''} - ${selected.name ?? ''}`
            : t('edit')
        }
        widthClassName="max-w-2xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div>
            <div className="text-xs mb-1">{t('code')}</div>
            <input
              className="form-control form-control-sm"
              value={f('code')}
              onChange={(e) => set('code', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('name')}</div>
            <input
              className="form-control form-control-sm"
              value={f('name')}
              onChange={(e) => set('name', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Kontak</div>
            <input
              className="form-control form-control-sm"
              value={f('contact_number')}
              onChange={(e) => set('contact_number', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Email</div>
            <input
              className="form-control form-control-sm"
              value={f('email')}
              onChange={(e) => set('email', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">{t('address')}</div>
            <input
              className="form-control form-control-sm"
              value={f('address')}
              onChange={(e) => set('address', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Kode Pos</div>
            <input
              className="form-control form-control-sm"
              value={f('postal_code')}
              onChange={(e) => set('postal_code', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Kota</div>
            <input
              className="form-control form-control-sm"
              value={f('city')}
              onChange={(e) => set('city', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Provinsi</div>
            <input
              className="form-control form-control-sm"
              value={f('state')}
              onChange={(e) => set('state', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Negara</div>
            <input
              className="form-control form-control-sm"
              value={f('country')}
              onChange={(e) => set('country', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">NPWP</div>
            <input
              className="form-control form-control-sm"
              value={f('npwp')}
              onChange={(e) => set('npwp', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Fax</div>
            <input
              className="form-control form-control-sm"
              value={f('fax_number')}
              onChange={(e) => set('fax_number', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Website</div>
            <input
              className="form-control form-control-sm"
              value={f('website')}
              onChange={(e) => set('website', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Syarat Pembayaran</div>
            <input
              className="form-control form-control-sm"
              value={f('payment_terms')}
              onChange={(e) => set('payment_terms', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Tipe Pelanggan</div>
            <input
              className="form-control form-control-sm"
              value={f('customer_type')}
              onChange={(e) => set('customer_type', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Industri</div>
            <input
              className="form-control form-control-sm"
              value={f('industry')}
              onChange={(e) => set('industry', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Account Manager</div>
            <input
              className="form-control form-control-sm"
              value={f('account_manager')}
              onChange={(e) => set('account_manager', e.target.value)}
            />
          </div>
          <div>
            <div className="text-xs mb-1">Perusahaan</div>
            <input
              className="form-control form-control-sm"
              value={f('company')}
              onChange={(e) => set('company', e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(draft.status)}
              onChange={(e) => set('status', e.target.checked)}
            />
            <span className="text-sm">{t('active')}</span>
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
              disabled={!draft.name}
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

export default ComponentsCustomer;
