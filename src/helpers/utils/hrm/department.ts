export interface DepartmentProperty {
  pkid: number;
  code: string;
  name: string;
  parent_department_pkid?: number | null;
  level: number;
  department_head_pkid?: number | null;
  cost_center_code?: string | null;
  budget_code?: string | null;
  location?: string | null;
  phone?: string | null;
  email?: string | null;
  start_date: Date | string;
  end_date?: Date | string | null;
  department_type: string; // Use DepartmentType if you have an enum/type
  employee_count: number;
  max_employee_count?: number | null;
  status: string; // Use DepartmentStatus if you have an enum/type
  description?: string | null;
  responsibilities?: string | null;
  objectives?: string | null;
  notes?: string | null;
}

export const departmentInitialState: DepartmentProperty = {
  pkid: 0,
  code: '',
  name: '',
  parent_department_pkid: null,
  level: 1,
  department_head_pkid: null,
  cost_center_code: null,
  budget_code: null,
  location: null,
  phone: null,
  email: null,
  start_date: '',
  end_date: null,
  department_type: '',
  employee_count: 0,
  max_employee_count: null,
  status: '',
  description: null,
  responsibilities: null,
  objectives: null,
  notes: null,
};
