'use client';

import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import type { IndustryCodeForm as IndustryCodeFormType } from '@/hooks/taxation/master_data/tax_references/industry_code/types';
import { useGenerateIndustryCodeCsv } from '@/hooks/taxation/master_data/tax_references/industry_code/useGenerateCsvIndustryCode';
import { useGetAllIndustryCode } from '@/hooks/taxation/master_data/tax_references/industry_code/useGetAllIndustryCode';
import { useHardDeleteIndustryCode } from '@/hooks/taxation/master_data/tax_references/industry_code/useHardDeleteIndustryCode';
import { useRestoreIndustryCode } from '@/hooks/taxation/master_data/tax_references/industry_code/useRestoreIndustryCode';
import { useSoftDeleteIndustryCode } from '@/hooks/taxation/master_data/tax_references/industry_code/useSoftDeleteIndustryCode';

import DropdownFilter from '@/components/apps/taxation/dropdown-filter';
import IndustryCodeTable, {
  IndustryCode,
} from '@/components/apps/taxation/master_data/tax_references/industry_code/_components/industry-code-table';
import ModalBulkIndustryCode from '@/components/apps/taxation/master_data/tax_references/industry_code/_components/modal-bulk-create-industry-code';
import ModalCreateIndustryCode from '@/components/apps/taxation/master_data/tax_references/industry_code/_components/modal-create-industry-code';
import ModalUpdateIndustryCode from '@/components/apps/taxation/master_data/tax_references/industry_code/_components/modal-update-industry-code';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { getCanCreateAllByRouter } from '@/constant/access_helper';

const ComponentsIndustryCode = () => {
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
    IndustryCode | undefined
  >(undefined);

  type IndustryCodeForm = IndustryCodeFormType;
  const [includeDeleted, setIncludeDeleted] = useState(true);
  const [onlyDeleted, setOnlyDeleted] = useState(false);

  const handleSetIncludeDeleted = (v: boolean) => {
    setIncludeDeleted(v);
    if (!v) {
      setOnlyDeleted(false);
    }
  };

  const handleSetOnlyDeleted = (v: boolean) => {
    setOnlyDeleted(v);
    if (v) setIncludeDeleted(true);
  };

  const { mutateAsync: softDeleteIndustryCode } = useSoftDeleteIndustryCode();
  const { mutateAsync: hardDeleteIndustryCode } = useHardDeleteIndustryCode();
  const { mutateAsync: restoreIndustryCode } = useRestoreIndustryCode();

  const {
    data: apiListIndustryCode = [],
    isLoading,
    refetch,
  } = useGetAllIndustryCode({
    includeDeleted,
  });

  const normalizeIndustryCode = (item: unknown): IndustryCode => {
    const normalized: Record<string, string | number | boolean | undefined> =
      {};
    if (typeof item === 'object' && item !== null) {
      for (const key in item) {
        const value = (item as Record<string, unknown>)[key];
        normalized[key] =
          value === null
            ? undefined
            : (value as string | number | boolean | undefined);
      }
    }
    return normalized as IndustryCode;
  };

  const normalizedApiListIndustryCode: IndustryCode[] = apiListIndustryCode.map(
    normalizeIndustryCode,
  );

  const listIndustryCode = onlyDeleted
    ? normalizedApiListIndustryCode.filter(
        (item: IndustryCode) => item.is_deleted,
      )
    : normalizedApiListIndustryCode;

  const generateCsvQuery = useGenerateIndustryCodeCsv({
    includeDeleted,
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
      link.setAttribute('download', 'industry-codes.csv');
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

  const handleSetModalEdit = (isOpen: boolean, data?: IndustryCode) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      setSelectedEditData(data);
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const handleEditRow = (data: IndustryCode) => {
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
              <title>${t('industry_code')}</title>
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

  const selectedEditDataForm: IndustryCodeForm | undefined = selectedEditData
    ? {
        code: selectedEditData.code,
        description: selectedEditData.description ?? '',
      }
    : undefined;

  const handleSetModalEditForm = (isOpen: boolean, data?: IndustryCodeForm) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      setSelectedEditData({
        code: data.code,
        description: data.description ?? '',
        is_deleted: false,
      });
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const handleSoftDelete = async (row: IndustryCode) => {
    await softDeleteIndustryCode(row.code as string);
    refetch?.();
  };

  const handleHardDelete = async (row: IndustryCode) => {
    await hardDeleteIndustryCode(row.code as string);
    refetch?.();
  };

  const handleRestore = async (row: IndustryCode) => {
    await restoreIndustryCode(row.code as string);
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
        {t('add')} {t('industry_code')} {t('new')}
      </button>
      <ModalCreateIndustryCode
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
      />
      <ModalUpdateIndustryCode
        modalEdit={modalEdit}
        setModalEdit={handleSetModalEditForm}
        refetch={refetch}
        currentData={selectedEditDataForm}
      />
      <ModalBulkIndustryCode
        show={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <IndustryCodeTable
          data={listIndustryCode}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={handleExportCSV}
          onEditRow={handleEditRow}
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
          deleteFunc={handleSoftDelete}
          hardDeleteFunc={handleHardDelete}
          restoreFunc={handleRestore}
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

export default ComponentsIndustryCode;
