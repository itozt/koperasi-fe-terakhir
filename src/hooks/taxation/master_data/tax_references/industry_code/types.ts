export interface IndustryCode {
  code: string;
  description: string;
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

export interface IndustryCodeForm {
  code: string;
  description?: string;
}

export interface IndustryCodeDropdownItem {
  code: string;
  description: string;
}

export interface IndustryCodeDropdownResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: IndustryCodeDropdownItem[];
}
