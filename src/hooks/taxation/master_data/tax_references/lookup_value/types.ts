export interface LookupValue {
  id: string;
  category: string;
  code: string;
  description: string;
  sequence_number?: number | null;
  tenant_id?: number;
  created_by?: string;
  created_date?: string;
  created_host?: string;
  updated_by?: string | null;
  updated_date?: string | null;
  updated_host?: string | null;
  is_deleted?: boolean;
  deleted_by?: string | null;
  deleted_date?: string | null;
  deleted_host?: string | null;
  [key: string]: string | boolean | number | null | undefined;
}

export interface LookupValueForm {
  category: string;
  code: string;
  description?: string;
  sequence_number?: number | null;
}

export interface LookupValueEditForm extends LookupValueForm {
  id: string;
}

export interface LookupValueDropdownItem {
  id: string;
  code: string;
  description: string;
  sequence_number: number | null;
}

export interface LookupValueDropdownResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: LookupValueDropdownItem[];
}
