import { Trash2 } from 'lucide-react';
import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';

import { ItemCombobox } from '@/components/apps/inventory/items/item/_components/ItemCombobox';
import QuantityInput from '@/components/commons/quantity-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface ItemRoutingProperty {
  description: string | null;
  quantity: number | null;
  total_price?: number | null;
  item_pkid: number | null;
  handleDelete?: () => void;
  handleOnChange?: (
    value: string | number | boolean | Date | null | (string | number | null)[],
    key: string,
    index: number,
  ) => void;
  index: number;
  length?: number;
  isDelete?: boolean;
  unit: string;
  price?: number | null;
}

const PurchaseOrderDetailDataComponent = ({
  description,
  quantity,
  total_price,
  item_pkid,
  handleDelete,
  handleOnChange,
  index,
  length,
  isDelete = true,
  unit,
  price,
}: ItemRoutingProperty) => {
  const { t } = getTranslation();

  return (
    <div className='flex flex-col gap-4 pb-4 md:flex-row md:items-start'>
      <div className='grid flex-1 grid-cols-1 gap-4 md:grid-cols-12'>
        {/* Item Select */}
        <div className='md:col-span-3'>
          <Label
            htmlFor={`item_pkid-${index}`}
            className='mb-1.5 block text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100'
          >
            {t('form_pr_purchase_request_item')}{' '}
            <span className='text-red-500'>*</span>
          </Label>
          <ItemCombobox
            value={item_pkid}
            placeholder='Select Item'
            onChange={(value, item) => {
              if (handleOnChange && item) {
                handleOnChange(
                  [value, item.unit_symbol || 'pcs'],
                  'item_pkid',
                  index,
                );
              }
            }}
            disabled={!isDelete}
            error={!item_pkid && isDelete}
          />
        </div>

        {/* Quantity Input */}
        <div className='md:col-span-2'>
          <Label
            htmlFor={`quantity-${index}`}
            className='mb-1.5 block text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100'
          >
            {t('form_pr_purchase_request_quantity')}{' '}
            <span className='text-red-500'>*</span>
          </Label>
          <QuantityInput
            quantityUnit={unit}
            placeholder='Qty'
            value={quantity?.toString() ?? ''}
            isDisabled={!isDelete}
            onChange={e => {
              const value = e.target.value.replace(/[^0-9]/g, '');
              if (handleOnChange) handleOnChange(value, 'quantity', index);
            }}
            className='h-11 border-stone-300 bg-white font-bold text-stone-900 dark:bg-stone-950 dark:text-stone-100'
          />
        </div>

        {/* Price Per Item */}
        <div className='md:col-span-2'>
          <Label className='mb-1.5 block text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100'>
            {t('price')}
          </Label>
          <Input
            type='number'
            value={price || ''}
            onChange={e =>
              handleOnChange && handleOnChange(e.target.value, 'price', index)
            }
            disabled={!isDelete}
            className='h-11 border-stone-300 bg-white font-bold text-stone-900 dark:bg-stone-950 dark:text-stone-100'
          />
        </div>

        {/* Total Price (Read Only Display) */}
        <div className='md:col-span-2'>
          <Label className='mb-1.5 block text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100'>
            {t('total_price')}
          </Label>
          <div className='flex h-11 items-center justify-end rounded-md bg-stone-50 px-3 text-sm font-bold text-stone-900 dark:bg-stone-900 dark:text-stone-100'>
            Rp {(Number(total_price) || 0).toLocaleString()}
          </div>
        </div>

        {/* Description Input */}
        <div className='md:col-span-3'>
          <Label
            htmlFor={`description-${index}`}
            className='mb-1.5 block text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100'
          >
            {t('form_pr_purchase_request_description')}
          </Label>
          <Input
            id={`description-${index}`}
            name={`description-${index}`}
            type='text'
            placeholder='...'
            className='h-11 border-stone-300 bg-white font-bold text-stone-900 focus:border-orange-500 focus:ring-orange-500/20 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100'
            onChange={e =>
              handleOnChange &&
              handleOnChange(e.target.value, 'description', index)
            }
            value={description || ''}
            disabled={!isDelete}
          />
        </div>
      </div>

      {/* Delete Button */}
      {isDelete && (
        <div className='flex items-center justify-center pt-0 md:pt-7'>
          <Button
            type='button'
            variant='ghost'
            size='icon'
            className='text-stone-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/20'
            onClick={handleDelete}
            disabled={length === 1}
          >
            <Trash2 className='h-5 w-5' />
          </Button>
        </div>
      )}
    </div>
  );
};

export default PurchaseOrderDetailDataComponent;
