'use client';

import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import type {
  TaxAccountCode,
  TaxAccountCodeForm,
  TaxAccountCodeRow,
} from '@/hooks/taxation/master_data/tax_rates_code/tax_account_code/types';
import { useGenerateCsvTaxAccountCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_code/useGenerateCsvTaxAccountCode';
import { useGetAllTaxAccountCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_code/useGetAllTaxAccountCode';
import { useHardDeleteTaxAccountCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_code/useHardDeleteTaxAccountCode';
import { useRestoreTaxAccountCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_code/useRestoreTaxAccountCode';
import { useSoftDeleteTaxAccountCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_code/useSoftDeleteTaxAccountCode';

import DropdownFilter from '@/components/apps/taxation/dropdown-filter';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { getCanCreateAllByRouter } from '@/constant/access_helper';

import ModalBulkTaxAccountCode from './_components/modal-bulk-create-tax-account-code';
import ModalCreateTaxAccountCode from './_components/modal-create-tax-account-code';
import ModalUpdateTaxAccountCode from './_components/modal-update-tax-account-code';
import TaxAccountCodeTable from './_components/tax-account-code-table';

const ComponentTaxAccountCode = () => {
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
    TaxAccountCode | undefined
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

  const { data, isLoading, refetch } = useGetAllTaxAccountCode({
    includeDeleted,
    includeRelation: true,
    sortBy: 'updated_date',
    sortDir: 'DESC',
  });

  const normalizedApiList: TaxAccountCode[] = Array.isArray(data?.rows)
    ? data?.rows.map((row: TaxAccountCode) => ({
        ...row,
        is_deleted:
          typeof row.is_deleted === 'boolean' ? row.is_deleted : false,
      }))
    : [];

  let list: TaxAccountCode[] = normalizedApiList;
  if (onlyDeleted) {
    list = normalizedApiList.filter((item: TaxAccountCode) => item.is_deleted);
  }

  const generateCsvQuery = useGenerateCsvTaxAccountCode({
    includeDeleted,
    includeRelation: true,
    includeAudit: true,
  });

  const handleExportCSV = async () => {
    const result = await generateCsvQuery.refetch();
    if (result && result.data) {
      let blob: Blob;
      if (result.data instanceof Blob) {
        blob = result.data;
      } else if (typeof result.data === 'string') {
        blob = new Blob([result.data], { type: 'text/csv' });
      } else {
        blob = new Blob([JSON.stringify(result.data)], { type: 'text/csv' });
      }
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'tax-account-codes.csv');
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

  const handleSetModalEdit = (isOpen: boolean, data?: TaxAccountCode) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      setSelectedEditData({
        ...data,
      });
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const handleEditRow = (data: TaxAccountCode) => {
    handleSetModalEdit(true, data);
  };

  const handlePrintTable = () => {
    if (tablePrintRef.current) {
      const printContents = tablePrintRef.current.innerHTML;
      const win = window.open('', '', 'height=700,width=1200');
      if (win) {
        win.document.write(`
          <html>
            <head>
              <title>${t('personal_tax_allowance')}</title>
              <style>
                body { font-family: Arial, sans-serif; }
                table { border-collapse: collapse; width: 100%; }
                th, td { border: 1px solid #ccc; padding: 8px; }
                th { background: #f3f3f3; }
              </style>
            </head>
            <body>
              ${printContents}
            </body>
          </html>
        `);
        win.document.close();
        win.focus();
        setTimeout(() => {
          win.print();
          win.close();
        }, 500);
      }
    }
  };

  const selectedEditDataForm: TaxAccountCode | undefined = selectedEditData
    ? {
        ...selectedEditData,
      }
    : undefined;

  const handleSetModalEditForm = (
    isOpen: boolean,
    data?: TaxAccountCodeForm,
  ) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      setSelectedEditData({
        ...(selectedEditData as TaxAccountCode),
        ...(data as TaxAccountCode),
        is_deleted: selectedEditData?.is_deleted ?? false,
      });
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const { mutateAsync: softDeleteTaxAccountCode } =
    useSoftDeleteTaxAccountCode();
  const { mutateAsync: hardDeleteTaxAccountCode } =
    useHardDeleteTaxAccountCode();
  const { mutateAsync: restoreTaxAccountCode } = useRestoreTaxAccountCode();

  const handleSoftDelete = async (row: TaxAccountCode) => {
    await softDeleteTaxAccountCode({
      code: row.code as string,
    });
    refetch?.();
  };

  const handleHardDelete = async (row: TaxAccountCode) => {
    await hardDeleteTaxAccountCode(row.code as string);
    refetch?.();
  };

  const handleRestore = async (row: TaxAccountCode) => {
    await restoreTaxAccountCode({ code: row.code as string });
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
        {t('add')} {t('tax_account_code')} {t('new')}
      </button>
      <ModalCreateTaxAccountCode
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
      />
      <ModalUpdateTaxAccountCode
        modalEdit={modalEdit}
        setModalEdit={handleSetModalEditForm}
        refetch={refetch}
        currentData={selectedEditDataForm}
      />
      <ModalBulkTaxAccountCode
        show={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <TaxAccountCodeTable
          data={list as TaxAccountCodeRow[]}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={handleExportCSV}
          onEditRow={handleEditRow as (data: TaxAccountCodeRow) => void}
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
            handleSoftDelete as (row: TaxAccountCodeRow) => void | Promise<void>
          }
          hardDeleteFunc={
            handleHardDelete as (row: TaxAccountCodeRow) => void | Promise<void>
          }
          restoreFunc={
            handleRestore as (row: TaxAccountCodeRow) => void | Promise<void>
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

export default ComponentTaxAccountCode;
