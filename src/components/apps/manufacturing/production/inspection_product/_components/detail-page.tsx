import { DataTable } from 'mantine-datatable';
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { useBulkUpdateInspectionProductStatusByPkid } from '@/hooks/manufacturing/inspection_product/useBulkUpdateInspectionProductStatusByPkid';
import { useUpdateInspectionProduct } from '@/hooks/manufacturing/inspection_product/useUpdateInspectionProduct';
import { useUpdateInspectionProductStatusByPkid } from '@/hooks/manufacturing/inspection_product/useUpdateInspectionProductStatusByPkid';

import QuantityInput from '@/components/commons/quantity-input';

import { WorkflowStatus } from '@/helpers/utils/global/listStatus';
import {
  inspectionProductInitialState,
  InspectionProductProperty,
} from '@/helpers/utils/manufacturing/inspection_product';
import { ProductionOrderProperty } from '@/helpers/utils/manufacturing/production_order';

interface InspectionProductDetail {
  data: InspectionProductProperty[];
  data_production_order: ProductionOrderProperty;
  refetch: () => void;
}

const InspectionProductDetailComponent = ({
  data,
  data_production_order,
  refetch,
}: InspectionProductDetail) => {
  const { mutateAsync: approveInspectionProduct } =
    useUpdateInspectionProductStatusByPkid();
  const { mutateAsync: bulkApproveInspectionProduct } =
    useBulkUpdateInspectionProductStatusByPkid();
  const { mutateAsync: updateInspectionProduct } = useUpdateInspectionProduct();
  const [selectedRecords, setSelectedRecords] = useState<
    InspectionProductProperty[]
  >([]);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const updatedInitialState = {
    ...inspectionProductInitialState,
    quantity_used: data_production_order.quantity ?? 0,
  };
  const [form, setForm] = useState(updatedInitialState);
  const [isHasReject, setIsHasReject] = useState(false);
  const [isAllRecordsSelected, setIsAllRecordsSelected] = useState(false);

  useEffect(() => {
    setIsAllRecordsSelected(
      selectedRecords.length === data.length && data.length > 0,
    );
  }, [selectedRecords, data]);

  useEffect(() => {
    if (form.quantity_reject)
      setForm(prev => ({
        ...prev,
        quantity_used:
          (data_production_order.quantity ?? 0) - (form.quantity_reject ?? 0),
      }));
  }, [data_production_order, form.quantity_reject]);

  const handleApproveReceiveProduct = async (pkid: number) => {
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
          await approveInspectionProduct({ pkid: pkid, data: data });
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

  const handleBulkApproveInspectionProduct = async () => {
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
            production_order_pkid: data_production_order.pkid,
            status: 'Approved',
            result: 'Pass',
          };
          await bulkApproveInspectionProduct({ data: data });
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
  const handleSelectRecord = (record: InspectionProductProperty) => {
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
  const mandatoryValidation = () => {
    const temp = { ...form };
    const requiredField = [] as string[];
    const excludeItemField = [
      'created_by',
      'created_date',
      'created_host',
      'updated_by',
      'updated_date',
      'updated_host',
      'is_deleted',
      'deleted_by',
      'deleted_date',
      'deleted_host',
    ] as string[];
    const requiredData = Object.keys(temp).filter(
      data => !excludeItemField.includes(data),
    );
    requiredData.forEach(field => {
      if (
        temp[field as keyof typeof temp] === null ||
        temp[field as keyof typeof temp] === undefined
      ) {
        requiredField.push(field);
      }
    });

    if (requiredField.length > 0) {
      setEmptyField(requiredField);
      return false;
    }
    return true;
  };
  const handleSubmit = async () => {
    const isMandatoryEmpty = mandatoryValidation();

    if (!isMandatoryEmpty) {
      Swal.fire({
        title: 'Some Field is Empty',
        text: 'Please fill all mandatory field',
        icon: 'error',
        confirmButtonText: 'Close',
      });
    } else {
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
            await updateInspectionProduct({
              pkid: data[0].pkid ?? 0,
              data: form,
            });
            setForm(updatedInitialState);
            setEmptyField([]);
            Swal.fire(
              'Saved!',
              'Your category has been saved.',
              'success',
            ).then(() => {
              refetch();
            });
          } catch {
            Swal.fire('Error!', 'Something went wrong', 'error');
          }
        }
      });
    }
  };
  const handleOnChange = (
    value: string | number | boolean | Date | null,
    name: string,
  ) => {
    setForm({ ...form, [name]: value });
  };
  return (
    <div className='panel border-white-light h-full px-0'>
      <div className='p-5'>
        <div className='space-y-5'>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label htmlFor='item_pkid'>Production Order Code</label>
              <input
                id='skill'
                name='skill'
                type='text'
                placeholder='Nama Skill'
                className='form-input'
                value={data_production_order?.code || ''}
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
                value={data_production_order?.warehouse?.name || ''}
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
                value={data_production_order?.item?.name || ''}
                disabled
              />
            </div>
            <div>
              <label htmlFor='quantity'>Quantity Request</label>
              <QuantityInput
                quantityUnit={data_production_order?.item?.unit?.symbol ?? ''}
                isDisabled={true}
                placeholder='Kuantitas Registrasi Aset'
                value={data_production_order.quantity?.toString() ?? ''}
              />
            </div>
          </div>
          <div>
            <label className='mt-1 flex cursor-pointer items-center'>
              <span className='text-white-dark mr-2'>
                Apakah Ada Item Reject (update purpose only) ?{' '}
                <span style={{ color: 'red' }}>*</span>
              </span>
              <input
                id='is_machine'
                type='checkbox'
                className='form-checkbox'
                onChange={e => setIsHasReject(e.target.checked)}
                checked={isHasReject}
              />
            </label>
          </div>
          {isHasReject && (
            <div className='grid grid-cols-5 gap-4'>
              <div className='col-span-2'>
                <label htmlFor='quantity_used'>
                  Total Quantity Accepted
                  <span style={{ color: 'red' }}>*</span>
                </label>
                <QuantityInput
                  quantityUnit={data_production_order?.item?.unit?.symbol ?? ''}
                  isDisabled={true}
                  value={form.quantity_used?.toString() ?? ''}
                  isError={emptyField.includes('quantity')}
                  onChange={e =>
                    handleOnChange(
                      e.target.value.replace(/[^0-9]/g, ''),
                      'quantity_used',
                    )
                  }
                  placeholder='Masukkan Quantity'
                />
              </div>
              <div className='col-span-2'>
                <label htmlFor='quantity_reject'>
                  Total Quantity Rejected
                  <span style={{ color: 'red' }}>*</span>
                </label>
                <QuantityInput
                  quantityUnit={data_production_order?.item?.unit?.symbol ?? ''}
                  isDisabled={isHasReject ? false : true}
                  value={form.quantity_reject?.toString() ?? '0'}
                  isError={emptyField.includes('quantity')}
                  onChange={e => {
                    const maxValue =
                      data_production_order?.quantity ?? Infinity; // Ambil nilai maksimum
                    let newValue = e.target.value.replace(/[^0-9]/g, '');

                    // Jika kosong, set ke '0', jika lebih besar dari maxValue, set ke maxValue
                    if (newValue === '') {
                      newValue = '0';
                    } else if (parseInt(newValue, 10) > maxValue) {
                      newValue = maxValue.toString();
                    }

                    handleOnChange(newValue, 'quantity_reject');
                  }}
                  placeholder='Masukkan Quantity'
                />
              </div>
              <div className='col-span-1 space-y-2'>
                <h1>for update purpose only</h1>
                <button
                  className='btn btn-sm btn-primary'
                  disabled={
                    form.quantity_reject || form.quantity_used ? false : true
                  }
                  onClick={handleSubmit}
                >
                  Update Inspection Data
                </button>
              </div>
            </div>
          )}
          <div className='space-y-4'>
            <h2 className='text-center text-xl font-bold'>
              List Inspection Product
            </h2>
            <div className='space-y-2'>
              <h1>Total Item Selected : {selectedRecords.length}</h1>
              <button
                className='btn btn-sm btn-primary'
                disabled={!isAllRecordsSelected}
                onClick={() => handleBulkApproveInspectionProduct()}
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
                      className='form-checkbox'
                      onChange={handleSelectAllRecords}
                      disabled={data.length === 0}
                    />
                  ),
                  render: (record: InspectionProductProperty) => (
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
                { title: 'Quantity Used', accessor: 'quantity_used' },
                { title: 'Quantity Rejected', accessor: 'quantity_reject' },
                {
                  title: 'Status',
                  accessor: 'approval',
                  render: (row: InspectionProductProperty) => (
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
                  render: (
                    record: InspectionProductProperty,
                    index: number,
                  ) => (
                    <div
                      className='flex items-center justify-center'
                      key={index}
                    >
                      <button
                        className='btn btn-sm btn-primary'
                        onClick={() =>
                          handleApproveReceiveProduct(record.pkid ?? 0)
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

export default InspectionProductDetailComponent;
