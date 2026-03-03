'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useGenerateCSVProductionRequest } from '@/hooks/manufacturing/production_request/useGenerateCSVProductionRequest';
import { useGetAllProductionRequestOnlyHeader } from '@/hooks/manufacturing/production_request/useGetAllProductionRequestOnlyHeader';

import ModalProductionRequest from '@/components/apps/manufacturing/production/production_request/_components/modal-production-request';
import ProductionRequestTable from '@/components/apps/manufacturing/production/production_request/_components/production-request-table';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

const ComponentsProductionRequest = () => {
  const { t } = getTranslation();

  const dispatch = useDispatch();

  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );
  const {
    data: listProductionRequest,
    isLoading,
    refetch,
  } = useGetAllProductionRequestOnlyHeader();
  const { generateCSV } = useGenerateCSVProductionRequest();

  const handleSetModal = (isOpen: boolean) => {
    dispatch(setModalForm(isOpen));
  };
  const handleSetModalEdit = (isOpen: boolean) => {
    dispatch(setModalEdit(isOpen));
  };
  return (
    <div className='space-y-5'>
      <button
        type='button'
        className='btn btn-primary'
        onClick={() => dispatch(setModalForm(true))}
      >
        {t('create')} {t('production_request')} {t('new')}
      </button>
      <ModalProductionRequest
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <ProductionRequestTable
          data={listProductionRequest}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={generateCSV}
        />
      </div>
    </div>
  );
};

export default ComponentsProductionRequest;
