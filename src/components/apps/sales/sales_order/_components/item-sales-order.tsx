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
  item_pkid: number | null;
  handleDelete?: () => void;
  handleOnChange?: (
    value: string | number | boolean | Date | null | (string | number | null)[],
    key: string,
    index: number,
  ) => void;
  index: number;
  length: number;
  isDelete?: boolean;
  unit: string;
  itemName?: string;
  isLocked?: boolean;
}

const SalesOrderDetailDataComponent = ({
  description,
  quantity,
  item_pkid,
  handleDelete,
  handleOnChange,
  index,
  length,
  isDelete = true,
  unit,
  itemName,
  isLocked = false,
}: ItemRoutingProperty) => {
  const { t } = getTranslation();

  return (
    <div className='flex flex-col gap-4 border-b border-stone-100 pb-4 last:border-0 dark:border-stone-800 md:flex-row md:items-start'>
      <div className='grid flex-1 grid-cols-1 gap-4 md:grid-cols-12'>
        {/* Item Select */}
        <div className='md:col-span-5'>
          <Label
            htmlFor={`item_pkid-${index}`}
            className='mb-1.5 block text-xs font-bold uppercase tracking-wider text-stone-600'
          >
            {t('form_pr_purchase_request_item')}{' '}
            <span className='text-red-500'>*</span>
          </Label>
          <ItemCombobox
            value={item_pkid}
            placeholder={itemName || 'Select Item'}
            onChange={(value, item) => {
              if (handleOnChange && item) {
                handleOnChange(
                  [
                    value,
                    item.unit_symbol || 'pcs',
                    Number(item.selling_price) || 0,
                  ],
                  'item_pkid',
                  index,
                );
              }
            }}
            disabled={!isDelete || isLocked}
            error={!item_pkid && isDelete} // scalable error handling can be added
          />
        </div>

        {/* Quantity Input */}
        <div className='md:col-span-3'>
          <Label
            htmlFor={`quantity-${index}`}
            className='mb-1.5 block text-xs font-bold uppercase tracking-wider text-stone-600'
          >
            {t('form_pr_purchase_request_quantity')}{' '}
            <span className='text-red-500'>*</span>
          </Label>
          <QuantityInput
            quantityUnit={unit}
            placeholder='Qty'
            value={quantity?.toString() ?? ''}
            isDisabled={!isDelete || isLocked}
            onChange={e => {
              const value = e.target.value.replace(/[^0-9]/g, '');
              if (handleOnChange) handleOnChange(value, 'quantity', index);
            }}
            className='h-11 border-stone-300 bg-white font-bold text-stone-900 dark:bg-stone-950'
          />
        </div>

        {/* Description Input */}
        <div className='md:col-span-4'>
          <Label
            htmlFor={`description-${index}`}
            className='mb-1.5 block text-xs font-bold uppercase tracking-wider text-stone-600'
          >
            {t('form_pr_purchase_request_description')}
          </Label>
          <Input
            id={`description-${index}`}
            name={`description-${index}`}
            type='text'
            placeholder='Add description...'
            className='h-11 border-stone-300 bg-white font-bold text-stone-900 focus:border-orange-500 focus:ring-orange-500/20 dark:border-stone-800 dark:bg-stone-950'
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
      {isDelete && !isLocked && (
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
export default SalesOrderDetailDataComponent;
