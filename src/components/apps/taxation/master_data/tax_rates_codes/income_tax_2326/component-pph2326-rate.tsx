'use client';

import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useGetPph2326Id } from '@/hooks/taxation/master_data/tax_rates_code/income_tax_2326/useGetPph2326Id';
import type {
  TaxRate,
  TaxRateForm,
  TaxRateRow,
} from '@/hooks/taxation/master_data/tax_rates_code/tax_rate/types';
import { useGenerateCsvTaxRate } from '@/hooks/taxation/master_data/tax_rates_code/tax_rate/useGenerateCsvTaxRate';
import { useGetAllTaxRate } from '@/hooks/taxation/master_data/tax_rates_code/tax_rate/useGetAllTaxRate';
import { useHardDeleteTaxRate } from '@/hooks/taxation/master_data/tax_rates_code/tax_rate/useHardDeleteTaxRate';
import { useRestoreTaxRate } from '@/hooks/taxation/master_data/tax_rates_code/tax_rate/useRestoreTaxRate';
import { useSoftDeleteTaxRate } from '@/hooks/taxation/master_data/tax_rates_code/tax_rate/useSoftDeleteTaxRate';

import DropdownFilter from '@/components/apps/taxation/dropdown-filter';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { getCanCreateAllByRouter } from '@/constant/access_helper';

import ModalBulkPph2326TaxRate from './_components/modal-bulk-create-pph2326-rate';
import ModalCreatePph2326TaxRate from './_components/modal-create-pph2326-rate';
import ModalUpdatePph2326TaxRate from './_components/modal-update-pph2326-rate';
import Pph2326RateTable from './_components/pph2326-rate-table';

const ComponentPph2326Rates = () => {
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

  const [selectedEditData, setSelectedEditData] = useState<TaxRate | undefined>(
    undefined,
  );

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

  const { data: PPH2326_TAX_TYPE_ID, isLoading: isLoadingPph2326 } =
    useGetPph2326Id();

  const { data, isLoading, refetch } = useGetAllTaxRate({
    includeDeleted,
    includeRelation: 'taxType,taxObjectCode',
    sortBy: 'updated_date',
    sortDir: 'DESC',
    // Use server-side filtering when PPN id is available
    filter: PPH2326_TAX_TYPE_ID
      ? { tax_type_id: PPH2326_TAX_TYPE_ID }
      : undefined,
  });

  const normalizedApiList: TaxRate[] = Array.isArray(data?.rows)
    ? data.rows.map((row: TaxRate) => ({
        ...row,
        id: row.id ?? '',
        is_deleted:
          typeof row.is_deleted === 'boolean' ? row.is_deleted : false,
      }))
    : [];

  let list: TaxRate[] = normalizedApiList;
  if (onlyDeleted) {
    list = normalizedApiList.filter((item: TaxRate) => item.is_deleted);
  }

  const generateCsvQuery = useGenerateCsvTaxRate({
    includeDeleted,
    includeRelation: 'taxType,taxObjectCode',
    includeAudit: true,
    filter: PPH2326_TAX_TYPE_ID
      ? { tax_type_id: PPH2326_TAX_TYPE_ID }
      : undefined,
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
      link.setAttribute('download', 'pph2326-rates.csv');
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

  const handleSetModalEdit = (isOpen: boolean, data?: TaxRate) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      setSelectedEditData({
        ...data,
        id: data.id ?? '',
      });
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const handleEditRow = (data: TaxRate) => {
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

  const selectedEditDataForm: TaxRate | undefined = selectedEditData
    ? {
        ...selectedEditData,
        id: selectedEditData.id ?? '',
      }
    : undefined;

  const handleSetModalEditForm = (isOpen: boolean, data?: TaxRateForm) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      setSelectedEditData({
        ...(selectedEditData as TaxRate),
        ...(data as TaxRate),
        id: selectedEditData?.id ?? '',
        is_deleted: false,
      });
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const { mutateAsync: softDeleteTaxRate } = useSoftDeleteTaxRate();
  const { mutateAsync: hardDeleteTaxRate } = useHardDeleteTaxRate();
  const { mutateAsync: restoreTaxRate } = useRestoreTaxRate();

  const handleSoftDelete = async (row: TaxRate) => {
    await softDeleteTaxRate({
      id: row.id as string,
    });
    refetch?.();
  };

  const handleHardDelete = async (row: TaxRate) => {
    await hardDeleteTaxRate(row.id as string);
    refetch?.();
  };

  const handleRestore = async (row: TaxRate) => {
    await restoreTaxRate({ id: row.id as string });
    refetch?.();
  };

  return (
    <div className='space-y-5'>
      <button
        type='button'
        className='btn btn-primary'
        onClick={() => dispatch(setModalForm(true))}
        disabled={
          !getCanCreateAllByRouter('erp.taxation') || !PPH2326_TAX_TYPE_ID
        }
        title={
          !PPH2326_TAX_TYPE_ID ? 'Loading PPh 23/26 tax type...' : undefined
        }
      >
        {t('add')}
        {t('income_tax_2326')} {t('new')}
      </button>
      <ModalCreatePph2326TaxRate
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
        ppnId={PPH2326_TAX_TYPE_ID ?? null}
      />
      <ModalUpdatePph2326TaxRate
        modalEdit={modalEdit}
        setModalEdit={handleSetModalEditForm}
        refetch={refetch}
        currentData={selectedEditDataForm}
        ppnId={PPH2326_TAX_TYPE_ID ?? null}
      />
      <ModalBulkPph2326TaxRate
        show={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        refetch={refetch}
        ppnId={PPH2326_TAX_TYPE_ID ?? null}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <Pph2326RateTable
          data={list as TaxRateRow[]}
          isLoading={isLoading || isLoadingPph2326}
          refetch={refetch}
          exportCSV={handleExportCSV}
          onEditRow={handleEditRow as (data: TaxRateRow) => void}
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
            handleSoftDelete as (row: TaxRateRow) => void | Promise<void>
          }
          hardDeleteFunc={
            handleHardDelete as (row: TaxRateRow) => void | Promise<void>
          }
          restoreFunc={
            handleRestore as (row: TaxRateRow) => void | Promise<void>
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
export default ComponentPph2326Rates;
