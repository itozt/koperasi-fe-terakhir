export interface ReceiveProductProperty {
  pkid: number | null;
  production_order_pkid?: number | null;
  warehouse_pkid: number | null;
  item_pkid?: number | null;
  code: string | null;
  quantity: number | null;
  date: Date | null;
  status: string | null;
  description?: string | null;
  is_active: boolean | null;
}

export const receiveProductInitialState: ReceiveProductProperty = {
  pkid: null,
  production_order_pkid: null,
  warehouse_pkid: null,
  item_pkid: null,
  code: null,
  quantity: null,
  date: null,
  status: null,
  description: null,
  is_active: null,
};
