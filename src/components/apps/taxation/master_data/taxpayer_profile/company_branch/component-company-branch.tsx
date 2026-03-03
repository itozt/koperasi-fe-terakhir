'use client';

import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import type {
  TaxpayerBranch,
  TaxpayerBranchForm,
  TaxpayerBranchRow,
} from '@/hooks/taxation/master_data/taxpayer_profile/company_branch/types';
import { useGenerateCsvTaxpayerBranch } from '@/hooks/taxation/master_data/taxpayer_profile/company_branch/useGenerateCsvTaxPayerBranch';
import { useGetAllTaxpayerBranch } from '@/hooks/taxation/master_data/taxpayer_profile/company_branch/useGetAllTaxPayerBranch';
import { useHardDeleteTaxpayerBranch } from '@/hooks/taxation/master_data/taxpayer_profile/company_branch/useHardDeleteTaxPayerBranch';
import { useRestoreTaxpayerBranch } from '@/hooks/taxation/master_data/taxpayer_profile/company_branch/useRestoreTaxPayerBranch';
import { useSoftDeleteTaxpayerBranch } from '@/hooks/taxation/master_data/taxpayer_profile/company_branch/useSoftDeleteTaxPayerBranch';

import DropdownFilter from '@/components/apps/taxation/dropdown-filter';
import ModalBulkBranch from '@/components/apps/taxation/master_data/taxpayer_profile/company_branch/_components/modal-bulk-create-tax-payer-branch';
import ModalCreateBranch from '@/components/apps/taxation/master_data/taxpayer_profile/company_branch/_components/modal-create-tax-payer-branch';
import ModalUpdateBranch from '@/components/apps/taxation/master_data/taxpayer_profile/company_branch/_components/modal-update-tax-payer-branch';
import BranchTable from '@/components/apps/taxation/master_data/taxpayer_profile/company_branch/_components/tax-payer-branch-table';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { getCanCreateAllByRouter } from '@/constant/access_helper';

const ComponentsTaxPayer = () => {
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
    TaxpayerBranchRow | undefined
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

  const {
    data: apiListResp,
    isLoading,
    refetch,
  } = useGetAllTaxpayerBranch({ includeDeleted, includeRelations: true });

  const normalizedApiListTaxPayer: TaxpayerBranchRow[] = Array.isArray(
    apiListResp?.data,
  )
    ? (apiListResp?.data as unknown as TaxpayerBranchRow[])
    : ([] as TaxpayerBranchRow[]);

  let listTaxPayer: TaxpayerBranchRow[] = normalizedApiListTaxPayer;
  if (onlyDeleted) {
    listTaxPayer = normalizedApiListTaxPayer.filter(
      (item: TaxpayerBranchRow) => item.is_deleted === true,
    );
  }

  const generateCsvQuery = useGenerateCsvTaxpayerBranch({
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
      link.setAttribute('download', 'tax-payers.csv');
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

  const handleSetModalEdit = (isOpen: boolean, data?: TaxpayerBranchRow) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      const cleanedData: TaxpayerBranchRow = Object.fromEntries(
        Object.entries({
          ...data,
          id: data.id ?? '',
        }).map(([k, v]) => [k, v === null ? undefined : v]),
      ) as TaxpayerBranchRow;
      setSelectedEditData(cleanedData);
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const handleEditRow = (data: TaxpayerBranchRow) => {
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
              <title>${t('taxpayer')}</title>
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

  const selectedEditDataForm: TaxpayerBranch | undefined = selectedEditData
    ? {
        ...selectedEditData,
        id: selectedEditData.id ?? '',
      }
    : undefined;

  const handleSetModalEditForm = (
    isOpen: boolean,
    data?: TaxpayerBranchForm,
  ) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      const merged = {
        ...(selectedEditData as TaxpayerBranchRow),
        ...(data as TaxpayerBranchRow),
        id: selectedEditData?.id ?? '',
        is_deleted: false,
      };
      const cleanedData: TaxpayerBranchRow = Object.fromEntries(
        Object.entries(merged).map(([k, v]) => [k, v === null ? undefined : v]),
      ) as TaxpayerBranchRow;
      setSelectedEditData(cleanedData);
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const { mutateAsync: softDeleteTaxPayer } = useSoftDeleteTaxpayerBranch();
  const { mutateAsync: hardDeleteTaxPayer } = useHardDeleteTaxpayerBranch();
  const { mutateAsync: restoreTaxPayer } = useRestoreTaxpayerBranch();

  const handleSoftDelete = async (row: TaxpayerBranchRow) => {
    await softDeleteTaxPayer({ id: String(row.id) });
    refetch?.();
  };

  const handleHardDelete = async (row: TaxpayerBranchRow) => {
    await hardDeleteTaxPayer(row.id as string);
    refetch?.();
  };

  const handleRestore = async (row: TaxpayerBranchRow) => {
    await restoreTaxPayer({ id: String(row.id) });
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
        {t('add')} {t('branch')} {t('new')}
      </button>
      <ModalCreateBranch
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
      />
      <ModalUpdateBranch
        modalEdit={modalEdit}
        setModalEdit={handleSetModalEditForm}
        refetch={refetch}
        currentData={selectedEditDataForm}
      />
      <ModalBulkBranch
        show={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <BranchTable
          data={listTaxPayer}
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

export default ComponentsTaxPayer;
