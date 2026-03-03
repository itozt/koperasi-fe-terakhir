'use client';

import { ShoppingCart, Trash2 } from 'lucide-react';

import { CartItem } from '@/types/pos/api';

interface CartSidebarProps {
  items: CartItem[];
  onRemoveItem: (itemId: number) => void;
  onUpdateQuantity: (itemId: number, quantity: number) => void;
  onConfirm: () => void;
  onClear: () => void;
  isProcessing: boolean;
}

export default function CartSidebar({
  items,
  onRemoveItem,
  onUpdateQuantity,
  onConfirm,
  onClear,
  isProcessing,
}: CartSidebarProps) {
  const calculateItemTotal = (item: CartItem) => {
    const subtotal = item.quantity * item.selling_price;
    const tax = subtotal * (item.tax.rate / 100);
    return subtotal + tax;
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + calculateItemTotal(item), 0);
  };

  const calculateTax = () => {
    return items.reduce((sum, item) => {
      const subtotal = item.quantity * item.selling_price;
      return sum + subtotal * (10 / 100);
    }, 0);
  };

  const calculateSubtotal = () => {
    return items.reduce(
      (sum, item) => sum + item.quantity * item.selling_price,
      0,
    );
  };

  return (
    <div className='w-96 bg-white border-r border-gray-200 flex flex-col h-screen'>
      {/* Header */}
      <div className='p-4 border-b border-gray-200'>
        <div className='flex items-center gap-2 mb-2'>
          <ShoppingCart className='w-6 h-6 text-blue-600' />
          <h2 className='text-xl font-bold text-gray-800'>Cart / Receipt</h2>
        </div>
        <p className='text-sm text-gray-500'>{items.length} item(s)</p>
      </div>

      {/* Cart Items */}
      <div className='flex-1 overflow-y-auto p-4 space-y-3'>
        {items.length === 0 ? (
          <div className='text-center text-gray-400 mt-8'>
            <ShoppingCart className='w-16 h-16 mx-auto mb-3 opacity-30' />
            <p>Cart is empty</p>
            <p className='text-sm mt-1'>Add items to get started</p>
          </div>
        ) : (
          items.map(item => (
            <div
              key={item.item_pkid}
              className='bg-gray-50 rounded-lg p-3 border border-gray-200'
            >
              <div className='flex justify-between items-start mb-2'>
                <div className='flex-1'>
                  <h3 className='font-semibold text-gray-800'>
                    {item.item_name}
                  </h3>
                  <p className='text-xs text-gray-500'>{item.item_code}</p>
                </div>
                <button
                  onClick={() => onRemoveItem(item.item_pkid)}
                  className='text-red-500 hover:text-red-700 p-1'
                  disabled={isProcessing}
                >
                  <Trash2 className='w-4 h-4' />
                </button>
              </div>

              <div className='flex items-center justify-between mb-2'>
                <div className='flex items-center gap-2'>
                  <button
                    onClick={() =>
                      onUpdateQuantity(item.item_pkid, item.quantity - 1)
                    }
                    className='w-7 h-7 bg-gray-200 hover:bg-gray-300 rounded flex items-center justify-center font-bold text-gray-700 disabled:opacity-50'
                    disabled={item.quantity <= 1 || isProcessing}
                  >
                    -
                  </button>
                  <span className='w-12 text-center font-semibold'>
                    {item.quantity}
                  </span>
                  <button
                    onClick={() =>
                      onUpdateQuantity(item.item_pkid, item.quantity + 1)
                    }
                    className='w-7 h-7 bg-gray-200 hover:bg-gray-300 rounded flex items-center justify-center font-bold text-gray-700 disabled:opacity-50'
                    disabled={isProcessing}
                  >
                    +
                  </button>
                </div>
                <div className='text-right'>
                  <p className='text-xs text-gray-500'>
                    @ Rp {item.selling_price.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className='text-right'>
                <p className='font-semibold text-gray-800'>
                  Rp {calculateItemTotal(item).toLocaleString()}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Summary & Actions */}
      {items.length > 0 && (
        <div className='border-t border-gray-200 p-4 space-y-3'>
          <div className='space-y-2'>
            <div className='flex justify-between text-sm'>
              <span className='text-gray-600'>Subtotal:</span>
              <span className='font-semibold'>
                Rp {calculateSubtotal().toLocaleString()}
              </span>
            </div>
            <div className='flex justify-between text-sm'>
              <span className='text-gray-600'>Tax (10%):</span>
              <span className='font-semibold'>
                Rp {calculateTax().toLocaleString()}
              </span>
            </div>
            <div className='flex justify-between text-lg font-bold border-t pt-2'>
              <span>Total:</span>
              <span className='text-blue-600'>
                Rp {calculateTotal().toLocaleString()}
              </span>
            </div>
          </div>

          <div className='space-y-2'>
            <button
              onClick={onConfirm}
              disabled={isProcessing}
              className='w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg transition-colors'
            >
              {isProcessing ? 'Processing...' : 'Confirm Transaction'}
            </button>
            <button
              onClick={onClear}
              disabled={isProcessing}
              className='w-full bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-700 font-semibold py-2 rounded-lg transition-colors'
            >
              Clear Cart
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
