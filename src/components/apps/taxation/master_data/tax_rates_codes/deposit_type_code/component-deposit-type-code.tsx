'use client';

import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import type {
  DepositTypeCode,
  DepositTypeCodeForm,
  DepositTypeCodeRow,
} from '@/hooks/taxation/master_data/tax_rates_code/deposit_type_code/types';
import { useGenerateCsvDepositTypeCode } from '@/hooks/taxation/master_data/tax_rates_code/deposit_type_code/useGenerateCsvDepositTypeCode';
import { useGetAllDepositTypeCode } from '@/hooks/taxation/master_data/tax_rates_code/deposit_type_code/useGetAllDepositTypeCode';
import { useHardDeleteDepositTypeCode } from '@/hooks/taxation/master_data/tax_rates_code/deposit_type_code/useHardDeleteDepositTypeCode';
import { useRestoreDepositTypeCode } from '@/hooks/taxation/master_data/tax_rates_code/deposit_type_code/useRestoreDepositTypeCode';
import { useSoftDeleteDepositTypeCode } from '@/hooks/taxation/master_data/tax_rates_code/deposit_type_code/useSoftDeleteDepositTypeCode';

import DropdownFilter from '@/components/apps/taxation/dropdown-filter';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { getCanCreateAllByRouter } from '@/constant/access_helper';

import DepositTypeCodeTable from './_components/deposit-type-code-table';
import ModalBulkDepositTypeCode from './_components/modal-bulk-create-deposit-type-code';
import ModalCreateDepositTypeCode from './_components/modal-create-deposit-type-code';
import ModalUpdateDepositTypeCode from './_components/modal-update-deposit-type-code';

const ComponentDepositTypeCode = () => {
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
    DepositTypeCode | undefined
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

  const { data, isLoading, refetch } = useGetAllDepositTypeCode({
    includeDeleted,
    includeRelation: true,
  });

  const normalizedApiList: DepositTypeCode[] = Array.isArray(data?.rows)
    ? data?.rows.map((row: DepositTypeCode) => ({
        ...row,
        is_deleted:
          typeof row.is_deleted === 'boolean' ? row.is_deleted : false,
      }))
    : [];

  let list: DepositTypeCode[] = normalizedApiList;
  if (onlyDeleted) {
    list = normalizedApiList.filter((item: DepositTypeCode) => item.is_deleted);
  }

  const generateCsvQuery = useGenerateCsvDepositTypeCode({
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
      link.setAttribute('download', 'deposit-type-codes.csv');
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

  const handleSetModalEdit = (isOpen: boolean, data?: DepositTypeCode) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      setSelectedEditData({
        ...data,
      });
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const handleEditRow = (data: DepositTypeCode) => {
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

  const selectedEditDataForm: DepositTypeCode | undefined = selectedEditData
    ? {
        ...selectedEditData,
      }
    : undefined;

  const handleSetModalEditForm = (
    isOpen: boolean,
    data?: DepositTypeCodeForm,
  ) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      setSelectedEditData({
        ...(selectedEditData as DepositTypeCode),
        ...(data as DepositTypeCode),
        is_deleted: false,
      });
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const { mutateAsync: softDelete } = useSoftDeleteDepositTypeCode();
  const { mutateAsync: hardDelete } = useHardDeleteDepositTypeCode();
  const { mutateAsync: restore } = useRestoreDepositTypeCode();

  const handleSoftDelete = async (row: DepositTypeCode) => {
    await softDelete({
      code: row.code,
    });
    refetch?.();
  };

  const handleHardDelete = async (row: DepositTypeCode) => {
    await hardDelete(row.code);
    refetch?.();
  };

  const handleRestore = async (row: DepositTypeCode) => {
    await restore({ code: row.code });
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
        {t('add')} {t('deposit_type_code')} {t('new')}
      </button>
      <ModalCreateDepositTypeCode
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
      />
      <ModalUpdateDepositTypeCode
        modalEdit={modalEdit}
        setModalEdit={handleSetModalEditForm}
        refetch={refetch}
        currentData={selectedEditDataForm}
      />
      <ModalBulkDepositTypeCode
        show={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <DepositTypeCodeTable
          data={list as DepositTypeCodeRow[]}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={handleExportCSV}
          onEditRow={handleEditRow as (data: DepositTypeCodeRow) => void}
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
              row: DepositTypeCodeRow,
            ) => void | Promise<void>
          }
          hardDeleteFunc={
            handleHardDelete as (
              row: DepositTypeCodeRow,
            ) => void | Promise<void>
          }
          restoreFunc={
            handleRestore as (row: DepositTypeCodeRow) => void | Promise<void>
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

export default ComponentDepositTypeCode;
