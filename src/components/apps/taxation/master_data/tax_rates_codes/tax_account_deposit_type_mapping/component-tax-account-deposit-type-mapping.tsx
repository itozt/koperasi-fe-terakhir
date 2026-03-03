'use client';

import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
// Hooks & Types (Tax Account Deposit Type Mapping)
import type {
  TaxAccountDepositTypeMapping,
  TaxAccountDepositTypeMappingForm,
  TaxAccountDepositTypeMappingRow,
} from '@/hooks/taxation/master_data/tax_rates_code/tax_account_deposit_type_mapping/types';
import { useGenerateCsvTaxAccountDepositTypeMapping } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_deposit_type_mapping/useGenerateCsvTaxAccountDepositTypeMapping';
import { useGetAllTaxAccountDepositTypeMapping } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_deposit_type_mapping/useGetAllTaxAccountDepositTypeMapping';
import { useHardDeleteTaxAccountDepositTypeMapping } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_deposit_type_mapping/useHardDeleteTaxAccountDepositTypeMapping';
import { useRestoreTaxAccountDepositTypeMapping } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_deposit_type_mapping/useRestoreTaxAccountDepositTypeMapping';
import { useSoftDeleteTaxAccountDepositTypeMapping } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_deposit_type_mapping/useSoftDeleteTaxAccountDepositTypeMapping';

// Local components (modals & table)
import DropdownFilter from '@/components/apps/taxation/dropdown-filter';

import type { IRootState } from '@/store';
// Redux actions (assumed existing in themeConfig slice)
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { getCanCreateAllByRouter } from '@/constant/access_helper';

import ModalBulkTaxAccountDepositTypeMapping from './_components/modal-bulk-create-tax-account-deposit-type-mapping';
import ModalCreateTaxAccountDepositTypeMapping from './_components/modal-create-tax-account-deposit-type-mapping';
import ModalUpdateTaxAccountDepositTypeMapping from './_components/modal-update-tax-account-deposit-type-mapping';
import TaxAccountDepositTypeMappingTable from './_components/tax-account-deposit-type-mapping-table';

const ComponentTaxAccountDepositTypeMapping = () => {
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
    TaxAccountDepositTypeMapping | undefined
  >(undefined);

  const [includeDeleted, setIncludeDeleted] = useState<boolean>(true);
  const [onlyDeleted, setOnlyDeleted] = useState<boolean>(false);

  const handleSetIncludeDeleted = (v: boolean) => {
    setIncludeDeleted(v);
    if (!v) setOnlyDeleted(false);
  };
  const handleSetOnlyDeleted = (v: boolean) => {
    setOnlyDeleted(v);
    if (v) setIncludeDeleted(true);
  };

  const { data, isLoading, refetch } = useGetAllTaxAccountDepositTypeMapping({
    includeDeleted,
    includeRelations: true,
    sortBy: 'updated_date',
    sortDir: 'DESC',
  });

  const normalizedApiList: TaxAccountDepositTypeMapping[] = Array.isArray(
    data?.rows,
  )
    ? data?.rows.map(row => ({
        ...row,
        id: row.id ?? '',
        is_deleted:
          typeof row.is_deleted === 'boolean' ? row.is_deleted : false,
      }))
    : [];

  let list: TaxAccountDepositTypeMapping[] = normalizedApiList;
  if (onlyDeleted) {
    list = normalizedApiList.filter(item => item.is_deleted);
  }

  const generateCsvQuery = useGenerateCsvTaxAccountDepositTypeMapping({
    includeDeleted,
    includeRelations: true,
    includeAudit: true,
  });

  const handleExportCSV = async () => {
    const result = await generateCsvQuery.refetch();
    if (result && result.data) {
      let blob: Blob;
      if (result.data instanceof Blob) blob = result.data;
      else if (typeof result.data === 'string')
        blob = new Blob([result.data], { type: 'text/csv' });
      else blob = new Blob([JSON.stringify(result.data)], { type: 'text/csv' });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'tax-account-deposit-type-mapping.csv');
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    }
  };

  const handleSetModal = (isOpen: boolean) => {
    dispatch(setModalForm(isOpen));
    if (!isOpen) setSelectedEditData(undefined);
  };

  const handleSetModalEdit = (
    isOpen: boolean,
    data?: TaxAccountDepositTypeMapping,
  ) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) setSelectedEditData({ ...data, id: data.id ?? '' });
    else if (!isOpen) setSelectedEditData(undefined);
  };

  const handleEditRow = (data: TaxAccountDepositTypeMapping) => {
    handleSetModalEdit(true, data);
  };

  const handlePrintTable = () => {
    if (!tablePrintRef.current) return;
    const printContents = tablePrintRef.current.innerHTML;
    const win = window.open('', '', 'height=700,width=1200');
    if (win) {
      win.document.write(
        `<!DOCTYPE html><html><head><title>${t(
          'tax_account_deposit_type_mapping',
        )}</title><style>body{font-family:Arial,sans-serif;}table{border-collapse:collapse;width:100%;}th,td{border:1px solid #ccc;padding:8px;}th{background:#f3f3f3;}</style></head><body>${printContents}</body></html>`,
      );
      win.document.close();
      win.focus();
      setTimeout(() => {
        win.print();
        win.close();
      }, 400);
    }
  };

  const selectedEditDataForm: TaxAccountDepositTypeMapping | undefined =
    selectedEditData
      ? {
          ...selectedEditData,
          id: selectedEditData.id ?? '',
        }
      : undefined;

  const handleSetModalEditForm = (
    isOpen: boolean,
    data?: TaxAccountDepositTypeMappingForm,
  ) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      // Merge existing selected data (if any) with updated form values safely
      const base: Partial<TaxAccountDepositTypeMapping> = selectedEditData
        ? { ...selectedEditData }
        : {};
      setSelectedEditData({
        ...base,
        ...(data as TaxAccountDepositTypeMapping),
        id: (selectedEditData?.id || base.id || '') as string,
        is_deleted: false,
      });
    } else if (!isOpen) setSelectedEditData(undefined);
  };

  const { mutateAsync: softDelete } =
    useSoftDeleteTaxAccountDepositTypeMapping();
  const { mutateAsync: hardDelete } =
    useHardDeleteTaxAccountDepositTypeMapping();
  const { mutateAsync: restore } = useRestoreTaxAccountDepositTypeMapping();

  const handleSoftDelete = async (row: TaxAccountDepositTypeMapping) => {
    await softDelete({ id: row.id as string });
    refetch?.();
  };
  const handleHardDelete = async (row: TaxAccountDepositTypeMapping) => {
    await hardDelete(row.id as string);
    refetch?.();
  };
  const handleRestore = async (row: TaxAccountDepositTypeMapping) => {
    await restore({ id: row.id as string });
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
        {t('add')} {t('tax_account_deposit_type_mapping') || 'Mapping'}{' '}
        {t('new')}
      </button>
      <ModalCreateTaxAccountDepositTypeMapping
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
      />
      <ModalUpdateTaxAccountDepositTypeMapping
        modalEdit={modalEdit}
        setModalEdit={handleSetModalEditForm}
        refetch={refetch}
        currentData={selectedEditDataForm}
      />
      <ModalBulkTaxAccountDepositTypeMapping
        show={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <TaxAccountDepositTypeMappingTable
          data={list as TaxAccountDepositTypeMappingRow[]}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={handleExportCSV}
          onEditRow={
            handleEditRow as (d: TaxAccountDepositTypeMappingRow) => void
          }
          onBulkInsert={() => setShowBulkModal(true)}
          onPrint={handlePrintTable}
          tableRef={tablePrintRef}
          filter={{
            includeDeleted,
            onlyDeleted,
            setIncludeDeleted: (v: boolean) => {
              handleSetIncludeDeleted(v);
              if (!v) refetch?.();
            },
            setOnlyDeleted: handleSetOnlyDeleted,
          }}
          deleteFunc={
            handleSoftDelete as (
              row: TaxAccountDepositTypeMappingRow,
            ) => void | Promise<void>
          }
          hardDeleteFunc={
            handleHardDelete as (
              row: TaxAccountDepositTypeMappingRow,
            ) => void | Promise<void>
          }
          restoreFunc={
            handleRestore as (
              row: TaxAccountDepositTypeMappingRow,
            ) => void | Promise<void>
          }
          filterDropdown={
            <DropdownFilter
              includeDeleted={includeDeleted}
              onlyDeleted={onlyDeleted}
              setIncludeDeleted={(v: boolean) => {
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

export default ComponentTaxAccountDepositTypeMapping;
