import {
  Category,
  Item,
  StockInfo,
  TransactionHistory,
  TransactionRequest,
  TransactionResponse,
} from '@/types/pos/api';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_POS_API_URL || 'http://localhost:4701/pos/api';

async function fetchJson(url: string, options?: RequestInit) {
  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      // API might be not ready yet, suppress error for 404
      if (response.status === 404) {
        return null;
      }
      // eslint-disable-next-line no-console
      console.warn(`API Warning: ${response.status} ${response.statusText}`);
      return null;
    }

    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text();
      // eslint-disable-next-line no-console
      console.warn(
        `Invalid JSON response from ${url}:`,
        text.substring(0, 100),
      );
      return null;
    }

    return response.json();
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('Network error (API inactive?):', error);
    return null;
  }
}

export const posApi = {
  // Get all items from POS (which integrates with Inventory)
  async getItems(categoryId?: number): Promise<Item[]> {
    const url = categoryId
      ? `${API_BASE_URL}/item?category_id=${categoryId}`
      : `${API_BASE_URL}/item`;

    const data = await fetchJson(url, {
      cache: 'no-store',
    });
    return data?.data || [];
  },

  // Get all item categories
  async getCategories(): Promise<Category[]> {
    const data = await fetchJson(`${API_BASE_URL}/item/categories`, {
      cache: 'no-store',
    });
    return data?.data || [];
  },

  // Get stock information for a specific item
  async getItemStock(itemId: number): Promise<StockInfo> {
    const data = await fetchJson(`${API_BASE_URL}/item/stock/${itemId}`, {
      cache: 'no-store',
    });
    return data?.data;
  },

  // Create transaction with automatic stock reservation
  async createTransaction(
    request: TransactionRequest,
  ): Promise<TransactionResponse> {
    const data = await fetchJson(
      `${API_BASE_URL}/transaction/with-reservation`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      },
    );

    if (!data?.isSuccess) {
      throw new Error(data?.message || 'Failed to create transaction');
    }

    return data;
  },

  // Get transaction history with reservation status
  async getTransactionHistory(): Promise<TransactionHistory[]> {
    const response = await fetch(`${API_BASE_URL}/transaction/history`, {
      cache: 'no-store',
    });
    const data = await response.json();
    return data.data || [];
  },
};
