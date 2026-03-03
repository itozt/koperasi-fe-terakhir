export interface TaxOffice {
  code: string;
  name: string;
  office_type?: string | null;
  parent_office_code?: string | null;
  is_head_office: boolean;
  address?: string | null;
  city?: string | null;
  state_province?: string | null;
  postal_code?: string | null;
  phone?: string | null;
  email?: string | null;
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

export interface TaxOfficeForm {
  code: string;
  name: string;
  office_type?: string | null;
  parent_office_code?: string | null;
  is_head_office: boolean;
  address?: string | null;
  city?: string | null;
  state_province?: string | null;
  postal_code?: string | null;
  phone?: string | null;
  email?: string | null;
}

export interface TaxOfficeDropdownItem {
  code: string;
  name: string;
  office_type?: string;
  is_head_office: boolean;
}

export interface TaxOfficeDropdownResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: TaxOfficeDropdownItem[];
}
