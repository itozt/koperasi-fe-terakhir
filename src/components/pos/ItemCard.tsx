'use client';

import { Item } from '@/types/pos/api';
import { Plus, Package } from 'lucide-react';

interface ItemCardProps {
  item: Item;
  onAddToCart: (item: Item) => void;
  disabled?: boolean;
}

export default function ItemCard({
  item,
  onAddToCart,
  disabled,
}: ItemCardProps) {
  return (
    <div className='bg-white rounded-lg border border-gray-200 p-4 hover:shadow-lg transition-shadow'>
      <div className='flex items-start justify-between mb-3'>
        <div className='flex-1'>
          <h3 className='font-semibold text-gray-800 mb-1'>{item.name}</h3>
          <p className='text-xs text-gray-500'>{item.code}</p>
        </div>
        <div className='bg-blue-50 p-2 rounded-lg'>
          <Package className='w-5 h-5 text-blue-600' />
        </div>
      </div>

      <div className='mb-4'>
        <p className='text-2xl font-bold text-blue-600'>
          Rp {(item.selling_price || 0).toLocaleString()}
        </p>
      </div>

      <button
        onClick={() => onAddToCart(item)}
        disabled={disabled}
        className='w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors'
      >
        <Plus className='w-4 h-4' />
        Add to Cart
      </button>
    </div>
  );
}
