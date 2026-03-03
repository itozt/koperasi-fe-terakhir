import { DataTable } from 'mantine-datatable';
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { useUpdateIssueMaterialStatusByPkid } from '@/hooks/manufacturing/issue_material/useUpdateIssueMaterialStatusByPkid';
import { useBulkUpdateTransferMaterialStatusByPkid } from '@/hooks/manufacturing/transfer_material/useBulkUpdateTransferMaterialStatusByPkid';

import QuantityInput from '@/components/commons/quantity-input';

import { WorkflowStatus } from '@/helpers/utils/global/listStatus';
import { ProductionRequestProperty } from '@/helpers/utils/manufacturing/production_request';
import { TransferMaterialProperty } from '@/helpers/utils/manufacturing/transfer_material';

interface TransferMaterialDetail {
  data: TransferMaterialProperty[];
  data_production_request: ProductionRequestProperty;
  refetch: () => void;
}

const TransferMaterialDetailComponent = ({
  data,
  data_production_request,
  refetch,
}: TransferMaterialDetail) => {
  const { mutateAsync: approveTransferMaterial } =
    useUpdateIssueMaterialStatusByPkid();
  const { mutateAsync: bulkApproveTransferMaterial } =
    useBulkUpdateTransferMaterialStatusByPkid();
  const [selectedRecords, setSelectedRecords] = useState<
    TransferMaterialProperty[]
  >([]);
  const [isAllRecordsSelected, setIsAllRecordsSelected] = useState(false);

  useEffect(() => {
    setIsAllRecordsSelected(
      selectedRecords.length === data.length && data.length > 0,
    );
  }, [selectedRecords, data]);

  const handleApproveTransferMaterial = async (pkid: number) => {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Save it!',
      cancelButtonText: 'No, cancel!',
    }).then(async result => {
      if (result.isConfirmed) {
        try {
          const data = {
            status: 'Approved',
          };
          await approveTransferMaterial({ pkid: pkid, data: data });
          Swal.fire('Saved!', 'Your Approval has been saved.', 'success').then(
            () => {
              refetch();
            },
          );
        } catch {
          Swal.fire('Error!', 'Something went wrong', 'error');
        }
      }
    });
  };
  const handleBulkApproveTransferMaterial = async () => {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Save it!',
      cancelButtonText: 'No, cancel!',
    }).then(async result => {
      if (result.isConfirmed) {
        try {
          const data = {
            production_request_pkid: data_production_request.pkid,
            status: 'Approved',
            result: 'Pass',
          };
          await bulkApproveTransferMaterial({ data: data });
          Swal.fire('Saved!', 'Your Approval has been saved.', 'success').then(
            () => {
              refetch();
            },
          );
        } catch {
          Swal.fire('Error!', 'Something went wrong', 'error');
        }
      }
    });
  };
  const handleSelectRecord = (record: TransferMaterialProperty) => {
    const isSelected = selectedRecords.some(r => r.pkid === record.pkid);
    if (isSelected) {
      setSelectedRecords(selectedRecords.filter(r => r.pkid !== record.pkid));
    } else {
      setSelectedRecords([...selectedRecords, record]);
    }
  };

  const handleSelectAllRecords = () => {
    if (selectedRecords.length === data.length) {
      setSelectedRecords([]);
    } else {
      setSelectedRecords([...data]);
    }
  };

  return (
    <div className='panel border-white-light h-full px-0'>
      <div className='p-5'>
        <div className='space-y-5'>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label htmlFor='item_pkid'>Production Request Code</label>
              <input
                id='skill'
                name='skill'
                type='text'
                placeholder='Nama Skill'
                className='form-input'
                value={data_production_request?.code || ''}
                disabled
              />
            </div>
            <div>
              <label htmlFor='item_pkid'>Warehouse Name</label>
              <input
                id='skill'
                name='skill'
                type='text'
                placeholder='Nama Skill'
                className='form-input'
                value={data_production_request?.warehouse?.name || ''}
                disabled
              />
            </div>
            <div>
              <label htmlFor='item_pkid'>Item name</label>
              <input
                id='skill'
                name='skill'
                type='text'
                placeholder='Nama Skill'
                className='form-input'
                value={data_production_request?.item?.name || ''}
                disabled
              />
            </div>
            <div>
              <label htmlFor='quantity'>Quantity Request</label>
              <QuantityInput
                quantityUnit={data_production_request?.item?.unit?.symbol ?? ''}
                isDisabled={true}
                placeholder='Kuantitas Registrasi Aset'
                value={data_production_request.quantity?.toString() ?? ''}
              />
            </div>
          </div>
          <div className='space-y-4'>
            <h2 className='text-center text-xl font-bold'>
              List Transfer Material
            </h2>
            <div className='space-y-2'>
              <h1>Total Item Selected : {selectedRecords.length}</h1>
              <button
                className='btn btn-sm btn-primary'
                disabled={!isAllRecordsSelected}
                onClick={() => handleBulkApproveTransferMaterial()}
              >
                Approve All Records
              </button>
            </div>
            <DataTable
              className='table-hover whitespace-nowrap'
              records={data.map(item => ({
                ...item,
              }))}
              columns={[
                {
                  accessor: 'selection',
                  title: (
                    <input
                      type='checkbox'
                      checked={
                        selectedRecords.length === data.length &&
                        data.length > 0
                      }
                      onChange={handleSelectAllRecords}
                      className='form-checkbox'
                      disabled={data.length === 0}
                    />
                  ),
                  render: (record: TransferMaterialProperty) => (
                    <input
                      type='checkbox'
                      checked={selectedRecords.some(
                        r => r.pkid === record.pkid,
                      )}
                      className='form-checkbox'
                      onChange={() => handleSelectRecord(record)}
                    />
                  ),
                },
                { title: 'ID', accessor: 'pkid' },
                { title: 'Transfer Material Code', accessor: 'code' },
                { title: 'Quantity', accessor: 'quantity' },
                {
                  title: 'Status',
                  accessor: 'approval',
                  render: (row: TransferMaterialProperty) => (
                    <span
                      className={`badge bg-${
                        WorkflowStatus.find(x => x.value == row.status)?.color
                      }`}
                    >
                      {WorkflowStatus.find(x => x.value == row.status)?.label}
                    </span>
                  ),
                },
                { title: 'Approval Date', accessor: 'updated_date' },
                {
                  accessor: 'action',
                  render: (record: TransferMaterialProperty, index: number) => (
                    <div
                      className='flex items-center justify-center'
                      key={index}
                    >
                      <button
                        className='btn btn-sm btn-primary'
                        onClick={() =>
                          handleApproveTransferMaterial(record.pkid ?? 0)
                        }
                        disabled={record.status === 'Approved'}
                      >
                        Approve
                      </button>
                    </div>
                  ),
                },
              ]}
              highlightOnHover
              noRecordsText='No records found'
              minHeight={400}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransferMaterialDetailComponent;
