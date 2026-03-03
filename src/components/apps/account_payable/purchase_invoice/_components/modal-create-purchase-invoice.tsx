import { Dialog, Transition } from '@headlessui/react';
import { Loader, X } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Select, { SingleValue } from 'react-select';
import Swal from 'sweetalert2';

import {
  CreatePurchaseInvoicePayload,
  useCreatePurchaseInvoice,
} from '@/hooks/account_payable/purchase_invoice/useCreatePurchaseInvoice';
import { useGetEligiblePurchaseOrders } from '@/hooks/account_payable/purchase_invoice/useGetEligiblePurchaseOrders';
import { useGetPurchaseOrderByPkid } from '@/hooks/purchasing/purchase_order/useGetPurchaseOrderByPkid'; // Updated hook

import {
  purchaseInvoiceInitialState,
  PurchaseOrder,
} from '@/helpers/utils/account_payable/purchase_invoice';
import { SelectOptionProperty } from '@/helpers/utils/component/select';
import { isErrorResponse } from '@/helpers/utils/response_api/response_api';

interface IModalNewPurchaseInvoiceProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
}

const ModalCreatePurchaseInvoice = ({
  modal,
  setModal,
  refetch,
}: IModalNewPurchaseInvoiceProps) => {
  const { data: listEligiblePurchaseOrders } = useGetEligiblePurchaseOrders();
  const [selectedPkid, setSelectedPkid] = useState<number | null>(null);
  const { data: selectedPurchaseOrder } = useGetPurchaseOrderByPkid(
    selectedPkid as number,
    !!selectedPkid,
  );
  const createPurchaseInvoice = useCreatePurchaseInvoice();

  const [isLoadingCreate, setIsLoadingCreate] = useState<boolean>(false);
  const [purchaseOrderDropdown, setPurchaseOrderDropdown] = useState<
    SelectOptionProperty[]
  >([]);
  const [form, setForm] = useState(purchaseInvoiceInitialState);
  const [, setDescriptionLength] = useState<number>(0);
  const [emptyField, setEmptyField] = useState<string[]>([]);

  useEffect(() => {
    if (listEligiblePurchaseOrders) {
      setPurchaseOrderDropdown(
        listEligiblePurchaseOrders.map((item: PurchaseOrder) => ({
          value: item.pkid.toString(),
          label: item.code,
        })),
      );
    }
  }, [listEligiblePurchaseOrders]);

  useEffect(() => {
    if (selectedPurchaseOrder) {
      // Automatically set the currency code and other purchase order-related fields
      setForm(prev => ({
        ...prev,
        currency_code: selectedPurchaseOrder.currency_code ?? '',
        sub_total_item: selectedPurchaseOrder.total_amount ?? 0,
        sub_total_taxes: selectedPurchaseOrder.tax ?? 0,
        delivery_cost: selectedPurchaseOrder.delivery_cost ?? 0,
        total: selectedPurchaseOrder.total_amount ?? 0,
        discount_amount: selectedPurchaseOrder.discount_amount ?? 0,
      }));
    }
  }, [selectedPurchaseOrder]);

  const sanitizeInput = (input: string) => {
    const pattern = /[*'";{}()<>[\]]/g;
    return input.replace(pattern, '');
  };

  const handleOnChange = (
    value: string | number | boolean | Date | null,
    name: string,
  ) => {
    if (name === 'description') {
      const sanitizedValue = sanitizeInput(value as string);
      setDescriptionLength(sanitizedValue.length);
      setForm({ ...form, [name]: sanitizedValue });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSelectChange = (
    value: SingleValue<SelectOptionProperty>,
    name: string,
  ) => {
    if (value) {
      // ensure purchase_order_pkid stays a number in form state
      if (name === 'purchase_order_pkid') {
        const numeric = parseInt(value.value as string, 10);
        setForm(prev => ({ ...prev, [name]: isNaN(numeric) ? null : numeric }));
        setSelectedPkid(parseInt(value.value as string)); // Set pkid for fetching purchase order
        return;
      }
      setForm(prev => ({ ...prev, [name]: value.value }));
    }
  };

  const mandatoryValidation = () => {
    const requiredFields: (keyof typeof form)[] = [
      'purchase_order_pkid',
      'invoice_number',
      'invoice_date',
      'due_date',
      'received_date',
    ];
    const missingFields = requiredFields.filter(field => !form[field]);
    setEmptyField(missingFields);
    return missingFields.length === 0;
  };

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!mandatoryValidation()) {
      await Swal.fire({
        title: 'Some Fields are Empty',
        text: 'Please fill all mandatory fields',
        icon: 'error',
        confirmButtonText: 'Close',
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'Make sure all data is correct',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Save it!',
      cancelButtonText: 'No, cancel!',
    }).then(async result => {
      if (result.isConfirmed) {
        try {
          setIsLoadingCreate(true);
          // Normalize dates to YYYY-MM-DD strings and build typed payload
          const toYmd = (d: Date | null | undefined) =>
            d ? new Date(d).toISOString().split('T')[0] : null;
          const poPkid = form.purchase_order_pkid;
          const invoiceDate = toYmd(form.invoice_date);
          const dueDate = toYmd(form.due_date);
          if (poPkid == null) {
            setIsLoadingCreate(false);
            await Swal.fire('Error', 'Purchase Order is required.', 'error');
            return;
          }
          if (!invoiceDate) {
            setIsLoadingCreate(false);
            await Swal.fire('Error', 'Invoice Date is required.', 'error');
            return;
          }
          if (!dueDate) {
            setIsLoadingCreate(false);
            await Swal.fire('Error', 'Due Date is required.', 'error');
            return;
          }

          const payload: CreatePurchaseInvoicePayload = {
            purchase_order_pkid: poPkid,
            invoice_number: form.invoice_number ?? null,
            invoice_date: invoiceDate,
            due_date: dueDate,
            received_date: toYmd(form.received_date),
            description: form.description ?? null,
          };

          await createPurchaseInvoice.mutateAsync(payload);
          setForm(purchaseInvoiceInitialState);
          setIsLoadingCreate(false);
          setModal(false);
          Swal.fire(
            'Saved!',
            'Your purchase invoice has been saved.',
            'success',
          ).then(() => {
            refetch();
          });
        } catch (error) {
          setIsLoadingCreate(false);
          let errorMessage = 'Something went wrong';
          if (isErrorResponse(error)) {
            const responseMessage = error.response.data.message;
            errorMessage = responseMessage
              ? responseMessage.replace(/^[A-Z]{2} - /, '')
              : errorMessage;
          }
          await Swal.fire('Error!', errorMessage, 'error');
        }
      }
    });
  };

  const formatCurrencyDisplay = (
    value: number | null | undefined,
    currencyCode: string,
  ): string => {
    if (!value || isNaN(value)) return ''; // Handle null, undefined, and NaN cases
    return `${currencyCode} ${value.toLocaleString('en-US')}`;
  };

  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={() => {}}>
        <div className='fixed inset-0' />
        <div className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'>
          <form className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='my-8 w-full max-w-4xl overflow-hidden rounded-lg bg-white p-6 shadow-lg'>
              <div className='flex items-center justify-between border-b p-5 text-black'>
                <h5 className='text-lg font-bold'>
                  Create New Purchase Invoice
                </h5>
                <button
                  onClick={() => setModal(false)}
                  className='text-gray-400 hover:text-gray-500'
                >
                  <X />
                </button>
              </div>
              <div className='p-5 text-black'>
                <div className='grid grid-cols-3 gap-4'>
                  <div>
                    <label htmlFor='purchase_order_pkid'>
                      Purchase Order Code{' '}
                      <span className='text-red-500'>*</span>
                    </label>
                    <Select
                      options={purchaseOrderDropdown}
                      onChange={value =>
                        handleSelectChange(value, 'purchase_order_pkid')
                      }
                      value={
                        purchaseOrderDropdown.find(
                          option =>
                            Number(option.value) === form.purchase_order_pkid,
                        ) || null
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='currency_code'>Currency Code</label>
                    <input
                      id='currency_code'
                      type='text'
                      className='form-input'
                      value={form.currency_code ?? ''}
                      readOnly
                    />
                  </div>
                  <div>
                    <label htmlFor='invoice_number'>
                      Invoice Number <span className='text-red-500'>*</span>
                    </label>
                    <input
                      id='invoice_number'
                      type='text'
                      className='form-input'
                      onChange={e =>
                        handleOnChange(e.target.value, 'invoice_number')
                      }
                      value={form.invoice_number?.toString()}
                      placeholder='Example: INV-12345'
                      style={{
                        borderColor: emptyField.includes('invoice_number')
                          ? 'red'
                          : '',
                      }}
                    />
                  </div>

                  {selectedPurchaseOrder && (
                    <>
                      <div>
                        <label htmlFor='sub_total'>Sub Total</label>
                        <input
                          id='sub_total'
                          type='text'
                          className='form-input text-right'
                          value={formatCurrencyDisplay(
                            selectedPurchaseOrder.sub_total_item,
                            form.currency_code as string,
                          )}
                          readOnly
                        />
                      </div>
                      <div>
                        <label htmlFor='tax'>Tax</label>
                        <input
                          id='tax'
                          type='text'
                          className='form-input text-right'
                          value={formatCurrencyDisplay(
                            selectedPurchaseOrder.sub_total_taxes,
                            form.currency_code as string,
                          )}
                          readOnly
                        />
                      </div>
                      <div>
                        <label htmlFor='discount'>Discount</label>
                        <input
                          id='discount'
                          type='text'
                          className='form-input text-right'
                          value={formatCurrencyDisplay(
                            selectedPurchaseOrder.discount_amount,
                            form.currency_code as string,
                          )}
                          readOnly
                        />
                      </div>
                      <div>
                        <label htmlFor='delivery_cost'>Delivery Cost</label>
                        <input
                          id='delivery_cost'
                          type='text'
                          className='form-input text-right'
                          value={formatCurrencyDisplay(
                            selectedPurchaseOrder.delivery_cost,
                            form.currency_code as string,
                          )}
                          readOnly
                        />
                      </div>
                      <div>
                        <label htmlFor='total'>Total</label>
                        <input
                          id='total'
                          type='text'
                          className='form-input text-right'
                          value={formatCurrencyDisplay(
                            selectedPurchaseOrder.total,
                            form.currency_code as string,
                          )}
                          readOnly
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
              <div className='flex justify-end p-5'>
                {isLoadingCreate ? (
                  <button type='button' className='btn'>
                    <Loader /> Loading
                  </button>
                ) : (
                  <button
                    type='submit'
                    className='btn btn-primary'
                    onClick={handleSubmit}
                  >
                    Submit
                  </button>
                )}
              </div>
            </Dialog.Panel>
          </form>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ModalCreatePurchaseInvoice;
