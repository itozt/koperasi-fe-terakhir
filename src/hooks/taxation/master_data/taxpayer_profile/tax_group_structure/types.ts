/**
 * Types for TaxGroupStructure Master Data
 * Disesuaikan dengan model, DTO, dan struktur response terbaru.
 */

export interface Taxpayer {
  id: string;
  code?: string;
  name?: string;
  npwp?: string;
  tax_number?: string;
  company_name?: string;
}

export interface TaxGroupStructure {
  id: string;
  parent_taxpayer_id: string;
  child_taxpayer_id: string;
  group_relation_type: string;
  notes?: string | null;
  effective_date: string;
  end_date?: string | null;

  // Audit fields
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

  // Relations (optional)
  parentTaxpayer?: Taxpayer;
  childTaxpayer?: Taxpayer;
}

export interface TaxGroupStructureForm {
  parent_taxpayer_id: string;
  child_taxpayer_id: string;
  group_relation_type: string;
  notes?: string | null;
  effective_date: string;
  end_date?: string | null;
}

export interface TaxGroupStructureEditForm extends TaxGroupStructureForm {
  id: string;
}

export type TaxGroupStructureRow = TaxGroupStructure & {
  [key: string]: string | boolean | number | Date | undefined | null;
};

/** Dropdown type for select/search */
export interface TaxGroupStructureDropdownItem {
  id: string;
  label: string;
  parent_taxpayer_id: string;
  child_taxpayer_id: string;
  group_relation_type: string;
}

export interface TaxGroupStructureDropdownResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: TaxGroupStructureDropdownItem[];
}

/** ========== GENERIC RESPONSE TYPE ========== */
export interface BaseApiResponse<T> {
  isSuccess: boolean;
  message: string;
  status: number;
  data: T;
}
