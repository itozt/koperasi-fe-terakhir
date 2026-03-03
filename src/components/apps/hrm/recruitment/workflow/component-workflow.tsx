'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { useGetAllWorkflow } from '@/hooks/hrm/workflow/useGetAllWorkflow';

import { IRootState } from '@/store';
import { setModalForm } from '@/store/themeConfigSlice';

import { workflowProperty } from '@/helpers/utils/hrm/workflow';

import ModalWorkflow from './_components/modal-workflow';
import WorkflowTable from './_components/workflow-table';

const ComponentWorkflow = () => {
  const dispatch = useDispatch();
  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const { data, isLoading, refetch } = useGetAllWorkflow() as {
    data?: { data: workflowProperty[] };
    isLoading: boolean;
    refetch: () => void;
  };
  const handleSetModal = (isOpen: boolean) => {
    dispatch(setModalForm(isOpen));
  };

  // const [modalEdit, setModalEdit] = React.useState(false);
  // const [selectedWorkflow, setSelectedWorkflow] =
  React.useState<workflowProperty | null>(null);

  // For edit: const handleEditWorkflow = (workflow: any) => { setSelectedWorkflow(workflow); setModalEdit(true); };

  return (
    <div className='space-y-5'>
      <button
        type='button'
        className='btn btn-primary'
        onClick={() => dispatch(setModalForm(true))}
      >
        Add New Workflow
      </button>
      <ModalWorkflow
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
      />
      {/* <ModalEditWorkflow modal={modalEdit} setModal={setModalEdit} refetch={refetch} workflowData={selectedWorkflow} /> */}
      <div className='relative flex h-full flex-col gap-5'>
        <WorkflowTable
          data={data?.data}
          isLoading={isLoading}
          refetch={refetch}
        />
      </div>
    </div>
  );
};

export default ComponentWorkflow;
