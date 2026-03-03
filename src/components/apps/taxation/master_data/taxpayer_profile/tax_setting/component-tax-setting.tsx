'use client';

import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxSetting } from '@/hooks/taxation/master_data/taxpayer_profile/tax_setting/taxSettingTypes';
import { useGenerateCsvTaxSetting } from '@/hooks/taxation/master_data/taxpayer_profile/tax_setting/useGenerateCsvTaxSetting';
import { useGetAllTaxSetting } from '@/hooks/taxation/master_data/taxpayer_profile/tax_setting/useGetAllTaxSetting';
import { useHardDeleteTaxSetting } from '@/hooks/taxation/master_data/taxpayer_profile/tax_setting/useHardDeleteTaxSetting';
import { useRestoreTaxSetting } from '@/hooks/taxation/master_data/taxpayer_profile/tax_setting/useRestoreTaxSetting';
import { useSoftDeleteTaxSetting } from '@/hooks/taxation/master_data/taxpayer_profile/tax_setting/useSoftDeleteTaxSetting';

import DropdownFilter from '@/components/apps/taxation/dropdown-filter';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { getCanCreateAllByRouter } from '@/constant/access_helper';

import ModalBulkTaxSetting from './_components/modal-bulk-create-tax-setting';
import ModalCreateTaxSetting from './_components/modal-create-tax-setting';
import ModalUpdateTaxSetting from './_components/modal-update-tax-setting';
import TaxSettingTable from './_components/tax-setting-table';

const ComponentTaxSetting = () => {
  const { t } = getTranslation();

  const dispatch = useDispatch();

  const [showBulkModal, setShowBulkModal] = useState(false);
  const tablePrintRef = useRef<HTMLDivElement>(null);

  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );

  const [selectedEditData, setSelectedEditData] = useState<
    TaxSetting | undefined
  >(undefined);

  const [includeDeleted, setIncludeDeleted] = useState(true);
  const [onlyDeleted, setOnlyDeleted] = useState(false);

  const handleSetIncludeDeleted = (v: boolean) => {
    setIncludeDeleted(v);
    if (!v) setOnlyDeleted(false);
  };
  const handleSetOnlyDeleted = (v: boolean) => {
    setOnlyDeleted(v);
    if (v) setIncludeDeleted(true);
  };

  const { data, isLoading, refetch } = useGetAllTaxSetting({
    includeDeleted,
    includeRelations: true,
    sortBy: 'updated_date',
    sortDir: 'DESC',
  });

  const normalizedList: TaxSetting[] = Array.isArray(data?.rows)
    ? data.rows.map(row => ({
        ...row,
        id: row.id || '',
        is_deleted:
          typeof row.is_deleted === 'boolean' ? row.is_deleted : false,
      }))
    : [];
  const list = onlyDeleted
    ? normalizedList.filter(r => r.is_deleted)
    : normalizedList;

  const generateCsvQuery = useGenerateCsvTaxSetting({
    includeDeleted,
    includeRelations: true,
    includeAudit: true,
  });

  const handleExportCSV = async () => {
    const result = await generateCsvQuery.refetch();
    if (!result || !result.data) return;
    let blob: Blob;
    if (result.data instanceof Blob) blob = result.data;
    else if (typeof result.data === 'string')
      blob = new Blob([result.data], { type: 'text/csv' });
    else blob = new Blob([JSON.stringify(result.data)], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'tax-settings.csv');
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
    setTimeout(() => window.URL.revokeObjectURL(url), 800);
  };

  const handleSetModal = (open: boolean) => {
    dispatch(setModalForm(open));
    if (!open) setSelectedEditData(undefined);
  };
  const handleSetModalEdit = (open: boolean, data?: TaxSetting) => {
    dispatch(setModalEdit(open));
    if (open && data) setSelectedEditData({ ...data, id: data.id || '' });
    else if (!open) setSelectedEditData(undefined);
  };
  const handleEditRow = (row: TaxSetting) => handleSetModalEdit(true, row);

  const handlePrintTable = () => {
    if (!tablePrintRef.current) return;
    const printContents = tablePrintRef.current.innerHTML;
    const win = window.open('', '', 'height=700,width=1200');
    if (!win) return;
    win.document.write(`<!DOCTYPE html><html><head><title>${
      t('tax_setting') || 'Tax Setting'
    }</title>
      <style>body{font-family:Arial,sans-serif;}table{border-collapse:collapse;width:100%;}th,td{border:1px solid #ccc;padding:8px;}th{background:#f3f3f3;}</style>
      </head><body>${printContents}</body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => {
      win.print();
      win.close();
    }, 400);
  };

  const { mutateAsync: softDelete } = useSoftDeleteTaxSetting();
  const { mutateAsync: hardDelete } = useHardDeleteTaxSetting();
  const { mutateAsync: restore } = useRestoreTaxSetting();

  const handleSoftDelete = async (row: TaxSetting) => {
    await softDelete({ id: row.id });
    refetch?.();
  };
  const handleHardDelete = async (row: TaxSetting) => {
    await hardDelete(row.id);
    refetch?.();
  };
  const handleRestore = async (row: TaxSetting) => {
    await restore({ id: row.id });
    refetch?.();
  };

  return (
    <div className='space-y-5'>
      <button
        type='button'
        className='btn btn-primary'
        onClick={() => dispatch(setModalForm(true))}
        disabled={!getCanCreateAllByRouter('erp.taxation')}
      >
        {t('add')} {t('tax_setting') || 'Tax Setting'} {t('new')}
      </button>
      <ModalCreateTaxSetting
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
      />
      <ModalUpdateTaxSetting
        modalEdit={modalEdit}
        setModalEdit={(open, data) =>
          handleSetModalEdit(open, data as TaxSetting | undefined)
        }
        refetch={refetch}
        currentData={selectedEditData}
      />
      <ModalBulkTaxSetting
        show={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <TaxSettingTable
          data={list}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={handleExportCSV}
          onEditRow={row => handleEditRow(row as TaxSetting)}
          onBulkInsert={() => setShowBulkModal(true)}
          onPrint={handlePrintTable}
          tableRef={tablePrintRef}
          filter={{
            includeDeleted,
            onlyDeleted,
            setIncludeDeleted: v => {
              handleSetIncludeDeleted(v);
              if (!v) refetch?.();
            },
            setOnlyDeleted: handleSetOnlyDeleted,
          }}
          deleteFunc={row => handleSoftDelete(row as TaxSetting)}
          hardDeleteFunc={row => handleHardDelete(row as TaxSetting)}
          restoreFunc={row => handleRestore(row as TaxSetting)}
          filterDropdown={
            <DropdownFilter
              includeDeleted={includeDeleted}
              onlyDeleted={onlyDeleted}
              setIncludeDeleted={v => {
                handleSetIncludeDeleted(v);
                if (!v) refetch?.();
              }}
              setOnlyDeleted={handleSetOnlyDeleted}
            />
          }
        />
      </div>
    </div>
  );
};

export default ComponentTaxSetting;
