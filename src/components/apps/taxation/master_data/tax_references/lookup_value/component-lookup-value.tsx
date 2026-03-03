'use client';

import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { LookupValueEditForm } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';
import { useGenerateLookupValueCsv } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGenerateCsvLookupValue';
import { useGetAllLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetAllLookupValue';
import { useHardDeleteLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useHardDeleteLookupValue';
import { useRestoreLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useRestoreLookupValue';
import { useSoftDeleteLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useSoftDeleteLookupValue';

import DropdownFilter from '@/components/apps/taxation/dropdown-filter';
import LookupValueTable, {
  LookupValueRow,
} from '@/components/apps/taxation/master_data/tax_references/lookup_value/_components/lookup-value-table';
import ModalBulkLookupValue from '@/components/apps/taxation/master_data/tax_references/lookup_value/_components/modal-bulk-create-lookup-value';
import ModalCreateLookupValue from '@/components/apps/taxation/master_data/tax_references/lookup_value/_components/modal-create-lookup-value';
import ModalUpdateLookupValue from '@/components/apps/taxation/master_data/tax_references/lookup_value/_components/modal-update-lookup-value';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { getCanCreateAllByRouter } from '@/constant/access_helper';

const ComponentsLookupValue = () => {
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
    LookupValueRow | undefined
  >(undefined);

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

  const {
    data: apiListLookupValue = [],
    isLoading,
    refetch,
  } = useGetAllLookupValue({
    includeDeleted,
  });

  const { mutateAsync: softDeleteLookupValue } = useSoftDeleteLookupValue();
  const { mutateAsync: hardDeleteLookupValue } = useHardDeleteLookupValue();
  const { mutateAsync: restoreLookupValue } = useRestoreLookupValue();

  const normalizeLookupValue = (item: unknown): LookupValueRow => {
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
    return normalized as LookupValueRow;
  };

  const normalizedApiListLookupValue: LookupValueRow[] =
    apiListLookupValue.map(normalizeLookupValue);

  const listLookupValue = onlyDeleted
    ? normalizedApiListLookupValue.filter(
        (item: LookupValueRow) => item.is_deleted,
      )
    : normalizedApiListLookupValue;

  const generateCsvQuery = useGenerateLookupValueCsv({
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
      link.setAttribute('download', 'lookup-value.csv');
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

  const handleSetModalEdit = (isOpen: boolean, data?: LookupValueRow) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      const normalized: LookupValueRow = {
        id: data.id ?? '',
        category: data.category ?? '',
        code: data.code ?? '',
        description: data.description ?? '',
        sequence_number: data.sequence_number ?? undefined,
      };
      for (const key in data) {
        const value = data[key];
        if (!(key in normalized)) {
          normalized[key] = value === null ? undefined : value;
        }
      }
      setSelectedEditData(normalized);
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const handleEditRow = (data: LookupValueRow) => {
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
              <title>${t('lookup_value')}</title>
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

  const selectedEditDataForm: LookupValueEditForm | undefined = selectedEditData
    ? {
        id: selectedEditData.id ?? '',
        category: selectedEditData.category ?? '',
        code: selectedEditData.code ?? '',
        description: selectedEditData.description ?? '',
        sequence_number: selectedEditData.sequence_number ?? undefined,
      }
    : undefined;

  const handleSetModalEditForm = (
    isOpen: boolean,
    data?: {
      code: string;
      category: string;
      description?: string;
      sequence_number?: number | null;
    },
  ) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      setSelectedEditData({
        id: selectedEditData?.id ?? '',
        category: data.category ?? '',
        code: data.code ?? '',
        description: data.description ?? '',
        sequence_number: data.sequence_number ?? undefined,
        is_deleted: false,
      });
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const handleSoftDelete = async (row: LookupValueRow) => {
    await softDeleteLookupValue(row.id as string);
    refetch?.();
  };

  const handleHardDelete = async (row: LookupValueRow) => {
    await hardDeleteLookupValue(row.id as string);
    refetch?.();
  };

  const handleRestore = async (row: LookupValueRow) => {
    await restoreLookupValue(row.id as string);
    refetch?.();
  };

  return (
    <div className='space-y-5'>
      <button
        type='button'
        className='btn btn-primary'
        onClick={() => handleSetModal(true)}
        disabled={!getCanCreateAllByRouter('erp.taxation')}
      >
        {t('add')} {t('lookup_value')} {t('new')}
      </button>
      <ModalCreateLookupValue
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
      />
      <ModalUpdateLookupValue
        modalEdit={modalEdit}
        setModalEdit={handleSetModalEditForm}
        refetch={refetch}
        currentData={selectedEditDataForm}
      />
      <ModalBulkLookupValue
        show={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <LookupValueTable
          data={listLookupValue}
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

export default ComponentsLookupValue;
