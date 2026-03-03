// API Types
export interface Item {
  id?: number;
  pkid: number;
  code: string;
  name: string;
  selling_price?: number;
  item_category_pkid?: number;
}

export interface StockInfo {
  item_id: number;
  item_code: string;
  item_name: string;
  total_quantity: number;
  available_quantity: number;
  reserved_quantity: number;
  has_stock: boolean;
}

export interface Category {
  id?: number;
  pkid: number;
  name: string;
  description?: string;
  code?: string;
}

export interface CartItem {
  item_pkid: number;
  item_name: string;
  item_code: string;
  quantity: number;
  selling_price: number;
  tax: {
    rate: number;
  };
}

export interface TransactionRequest {
  transaction_date: string;
  payment_method: string;
  items: Array<{
    item_pkid: number;
    quantity: number;
    selling_price: number;
    tax: {
      rate: number;
    };
  }>;
}

export interface TransactionResponse {
  data: {
    pkid: string;
    code: string;
    transaction_date: string;
  };
  message: string;
  isSuccess: boolean;
  status: number;
}

export interface TransactionHistory {
  pkid: string;
  code: string;
  transaction_date: string;
  created_date: string;
  items?: Array<{
    pkid: string;
    code: string;
    quantity: number;
    price: string;
  }>;
  reservation_status: {
    reservation_id?: string;
    status: 'committed' | 'rolled_back' | 'pending' | 'unknown';
    committed_at?: string;
    rolled_back_at?: string;
    rollback_reason?: string;
  };
}
