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
} from '@/components/kop-ui';
import type { TableColumn, ControlColumn } from '@/components/kop-ui';

import { useGetAllInventoryTransferOnlyHeader } from '@/hooks/inventory/inventory_transfer/useGetAllInventoryTransferOnlyHeader';
import { useCreateInventoryTransfer } from '@/hooks/inventory/inventory_transfer/useCreateInventoryTransfer';
import { useGetAllWarehouse } from '@/hooks/inventory/master_data/warehouse/useGetAllWarehouse';

import {
  getCanCreateAllByRouter,
} from '@/constant/access_helper';
import {
  InventoryTransferItemProperty,
  inventoryTransferItemInitialState,
  transferType,
} from '@/helpers/utils/inventory/inventory_transfer_item';

/* ------------------------------------------------------------------ */
/*  helpers                                                           */
/* ------------------------------------------------------------------ */

type Option = { value: number; label: string };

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

function matchQuery(
  row: InventoryTransferItemProperty,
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
        'from_warehouse_pkid',
        'to_warehouse_pkid',
        'reference_number',
        'transfer_date',
        'status',
        'type',
        'total_quantity',
        'total_accepted_quantity',
        'total_rejected_quantity',
        'description',
      ];
  return keys.some((k) =>
    toText((row as Record<string, unknown>)[k]).toLowerCase().includes(q),
  );
}

/* ------------------------------------------------------------------ */
/*  component                                                         */
/* ------------------------------------------------------------------ */

const ComponentsInventoryTransfers = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  /* ---- backend hooks ---- */
  const { data: listData, isLoading } =
    useGetAllInventoryTransferOnlyHeader();
  const { data: warehouseData } = useGetAllWarehouse();
  const createMutation = useCreateInventoryTransfer();

  /* ---- RBAC ---- */
  const canCreate = getCanCreateAllByRouter('Transfer Items');

  /* ---- dropdown options ---- */
  const warehouseOptions = useMemo<Option[]>(
    () =>
      Array.isArray(warehouseData)
        ? warehouseData.map((w: Record<string, unknown>) => ({
            value: Number(w.pkid ?? w.id),
            label: `${w.code ?? ''} - ${w.name ?? ''}`,
          }))
        : [],
    [warehouseData],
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
  const [selected, setSelected] =
    useState<InventoryTransferItemProperty | null>(null);
  const [openAdd, setOpenAdd] = useState(false);
  const [openDetail, setOpenDetail] = useState(false);
  const [draft, setDraft] = useState<InventoryTransferItemProperty>({
    ...inventoryTransferItemInitialState,
  });

  /* ---- derived data ---- */
  const rows: InventoryTransferItemProperty[] = useMemo(
    () => (Array.isArray(listData) ? listData : []),
    [listData],
  );
  const filtered = useMemo(
    () => rows.filter((r) => matchQuery(r, query, searchKey)),
    [rows, query, searchKey],
  );
  const report = useMemo(() => {
    const total = rows.length;
    const totalQty = rows.reduce(
      (sum, r) => sum + (Number(r.total_quantity) || 0),
      0,
    );
    return { total, totalQty };
  }, [rows]);

  /* ---- columns ---- */
  const allColumns: Array<TableColumn<InventoryTransferItemProperty>> =
    useMemo(
      () => [
        { key: 'pkid', label: t('id'), className: 'min-w-[90px]' },
        { key: 'code', label: t('code'), className: 'min-w-[180px]' },
        {
          key: 'from_warehouse_pkid',
          label: t('from_warehouse'),
          className: 'min-w-[280px]',
          render: (r: InventoryTransferItemProperty) =>
            r.from_warehouse_pkid
              ? warehouseMap.get(Number(r.from_warehouse_pkid)) ??
                String(r.from_warehouse_pkid)
              : '-',
        },
        {
          key: 'to_warehouse_pkid',
          label: t('to_warehouse'),
          className: 'min-w-[280px]',
          render: (r: InventoryTransferItemProperty) =>
            r.to_warehouse_pkid
              ? warehouseMap.get(Number(r.to_warehouse_pkid)) ??
                String(r.to_warehouse_pkid)
              : '-',
        },
        { key: 'type', label: t('type'), className: 'min-w-[140px]' },
        { key: 'status', label: t('status'), className: 'min-w-[160px]' },
        {
          key: 'reference_number',
          label: t('reference_number'),
          className: 'min-w-[200px]',
          render: (r: InventoryTransferItemProperty) =>
            String(r.reference_number ?? '-'),
        },
        {
          key: 'transfer_date',
          label: t('transfer_date'),
          className: 'min-w-[180px]',
          render: (r: InventoryTransferItemProperty) =>
            r.transfer_date
              ? new Date(r.transfer_date).toISOString().slice(0, 10)
              : '-',
        },
        {
          key: 'total_quantity',
          label: t('total_quantity'),
          className: 'min-w-[140px]',
        },
        {
          key: 'total_accepted_quantity',
          label: t('accepted_quantity'),
          className: 'min-w-[160px]',
        },
        {
          key: 'total_rejected_quantity',
          label: t('rejected_quantity'),
          className: 'min-w-[160px]',
        },
        {
          key: 'description',
          label: t('description'),
          className: 'min-w-[260px]',
          render: (r: InventoryTransferItemProperty) =>
            String(r.description ?? '-'),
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
          if (c.key === 'from_warehouse_pkid')
            return r.from_warehouse_pkid
              ? warehouseMap.get(Number(r.from_warehouse_pkid)) ??
                  r.from_warehouse_pkid
              : '';
          if (c.key === 'to_warehouse_pkid')
            return r.to_warehouse_pkid
              ? warehouseMap.get(Number(r.to_warehouse_pkid)) ??
                  r.to_warehouse_pkid
              : '';
          return (r as Record<string, unknown>)?.[c.key] ?? '';
        }),
      ),
    [filtered, exportColumns, warehouseMap],
  );

  /* ---- handlers ---- */
  function onSearchKeyChange(next: string) {
    setSearchKey(next);
    saveString(UI_SEARCH_KEY, next);
  }

  function refetchData() {
    queryClient.invalidateQueries({
      queryKey: ['listInventoryTransfer'],
    });
  }

  const detailFields = useMemo(() => {
    if (!selected) return [];
    const used = new Set<string>();

    const base = allColumns
      .filter((c) => c && c.label)
      .map((c) => {
        used.add(String(c.key));
        return {
          key: String(c.key),
          label: c.label,
          value: c.render
            ? c.render(selected)
            : ((selected as Record<string, unknown>)?.[c.key] ?? '-'),
        };
      });

    const extras = Object.keys(selected)
      .filter((k) => !used.has(k))
      .sort()
      .map((k) => ({
        key: k,
        label: k,
        value: (() => {
          const v = (selected as Record<string, unknown>)[k];
          if (v === null || typeof v === 'undefined') return '-';
          if (typeof v === 'boolean') return v ? t('yes') : t('no');
          if (typeof v === 'object') {
            try {
              return JSON.stringify(v);
            } catch {
              return String(v);
            }
          }
          return String(v);
        })(),
      }));

    return [...base, ...extras];
  }, [allColumns, selected, t]);

  async function onSubmitAdd() {
    try {
      const payload: InventoryTransferItemProperty = {
        ...draft,
        from_warehouse_pkid: draft.from_warehouse_pkid
          ? String(draft.from_warehouse_pkid)
          : null,
        to_warehouse_pkid: draft.to_warehouse_pkid
          ? String(draft.to_warehouse_pkid)
          : null,
        transfer_date: draft.transfer_date
          ? new Date(draft.transfer_date)
          : new Date(),
        status: draft.status ?? 'draft',
        type: draft.type || 'internal',
        total_quantity: Number(draft.total_quantity ?? 0) || 0,
        total_accepted_quantity:
          Number(draft.total_accepted_quantity ?? 0) || 0,
        total_rejected_quantity:
          Number(draft.total_rejected_quantity ?? 0) || 0,
        is_rejected: Boolean(draft.is_rejected ?? false),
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
    <div className='pt-[5px] p-2 md:p-3 space-y-2'>
      {/* ---------- Report Panel ---------- */}
      <ReportPanel
        title={t('transfer_items')}
        items={[
          {
            label: t('total'),
            value: report.total,
            color: 'var(--subjudul-laporan-blue)',
          },
          {
            label: t('total_quantity'),
            value: report.totalQty,
            color: 'var(--subjudul-laporan-green)',
          },
        ]}
      />

      {/* ---------- List Panel ---------- */}
      <div className='bg-panel border border-stroke rounded-xl p-2.5 space-y-2.5'>
        <ListToolbar
          title={t('transfer_items')}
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
                      ...inventoryTransferItemInitialState,
                      transfer_date: new Date(),
                      status: 'draft',
                      type: 'internal',
                    });
                    setOpenAdd(true);
                  }}
                >
                  {t('add_data')}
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
          <div className='text-sm text-font-teks-tipis'>{t('loading')}</div>
        ) : null}

        <DataTable
          columns={allColumns}
          visibleKeys={visibleKeys}
          rows={filtered}
          getRowId={(r: InventoryTransferItemProperty) => r.pkid ?? 0}
          stickyHeader
          maxHeightClassName='max-h-[60vh]'
          pageSize={10}
          pageSizeOptions={[10, 20, 50, 0]}
          onRowClick={(row: InventoryTransferItemProperty) => {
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
        widthClassName='max-w-2xl'
      />

      {/* ---------- Add Modal ---------- */}
      <Modal
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        title={t('add_data')}
        widthClassName='max-w-2xl'
      >
        <div className='grid grid-cols-1 md:grid-cols-2 gap-2'>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>
              {t('code')}
            </div>
            <input
              className='form-control form-control-sm'
              value={String(draft.code ?? '')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, code: e.target.value }))
              }
            />
          </div>
          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>
              {t('transfer_date')}
            </div>
            <input
              type='date'
              className='form-control form-control-sm'
              value={
                draft.transfer_date
                  ? new Date(draft.transfer_date).toISOString().slice(0, 10)
                  : ''
              }
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  transfer_date: e.target.value
                    ? new Date(e.target.value)
                    : null,
                }))
              }
            />
          </div>

          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>
              {t('status')}
            </div>
            <input
              className='form-control form-control-sm'
              value={String(draft.status ?? '')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, status: e.target.value }))
              }
            />
          </div>

          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>
              {t('from_warehouse')}
            </div>
            <select
              className='form-control form-control-sm'
              value={String(draft.from_warehouse_pkid ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  from_warehouse_pkid:
                    e.target.value === '' ? null : e.target.value,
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
              {t('to_warehouse')}
            </div>
            <select
              className='form-control form-control-sm'
              value={String(draft.to_warehouse_pkid ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  to_warehouse_pkid:
                    e.target.value === '' ? null : e.target.value,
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
              {t('type')}
            </div>
            <select
              className='form-control form-control-sm'
              value={String(draft.type ?? 'internal')}
              onChange={(e) =>
                setDraft((p) => ({ ...p, type: e.target.value }))
              }
            >
              {transferType.map((tt) => (
                <option key={tt.value} value={tt.value}>
                  {tt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>
              {t('supplier')} ID
            </div>
            <input
              className='form-control form-control-sm'
              inputMode='decimal'
              value={String(draft.supplier_pkid ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  supplier_pkid:
                    e.target.value === '' ? null : Number(e.target.value),
                }))
              }
            />
          </div>

          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>
              {t('customer')} ID
            </div>
            <input
              className='form-control form-control-sm'
              inputMode='decimal'
              value={String(draft.customer_pkid ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  customer_pkid:
                    e.target.value === '' ? null : Number(e.target.value),
                }))
              }
            />
          </div>

          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>
              {t('reference_number')}
            </div>
            <input
              className='form-control form-control-sm'
              value={String(draft.reference_number ?? '')}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  reference_number: e.target.value,
                }))
              }
            />
          </div>

          <div>
            <div className='text-xs mb-1 text-font-teks-tipis'>
              {t('total_quantity')}
            </div>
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
            <div className='text-xs mb-1 text-font-teks-tipis'>
              {t('accepted_quantity')}
            </div>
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
            <div className='text-xs mb-1 text-font-teks-tipis'>
              {t('rejected_quantity')}
            </div>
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
            <div className='text-xs mb-1 text-font-teks-tipis'>
              {t('description')}
            </div>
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
            {t('cancel')}
          </button>
          <button
            type='button'
            className='kop-btn kop-btn-primary'
            onClick={onSubmitAdd}
            disabled={!draft.transfer_date}
          >
            {t('save')}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default ComponentsInventoryTransfers;
