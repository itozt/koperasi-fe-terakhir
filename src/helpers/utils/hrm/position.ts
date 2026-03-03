export interface PositionProperty {
  pkid: number;
  code: string;
  name: string;
  department_pkid: number;
  parent_position_pkid?: number | null;
  salary_grade_pkid: number;
  level: number;
  position_category: string; // Use PositionCategory if you have a type/enum
  employment_type: string; // Use EmploymentStatus if you have a type/enum
  min_qualifications?: string | null;
  required_experience?: number | null;
  required_skills?: string | null;
  job_description?: string | null;
  responsibilities?: string | null;
  additional_allowances?: string | null;
  headcount_limit?: number | null;
  current_headcount: number;
  work_location?: string | null;
  work_schedule?: string | null;
  effective_date: Date | string;
  end_date?: Date | string | null;
  status: string; // Use PositionStatus if you have a type/enum
  description?: string | null;
  notes?: string | null;
}

export const positionInitialState: PositionProperty = {
  pkid: 0,
  code: '',
  name: '',
  department_pkid: 0,
  parent_position_pkid: null,
  salary_grade_pkid: 0,
  level: 1,
  position_category: '',
  employment_type: '',
  min_qualifications: null,
  required_experience: null,
  required_skills: null,
  job_description: null,
  responsibilities: null,
  additional_allowances: null,
  headcount_limit: null,
  current_headcount: 0,
  work_location: null,
  work_schedule: null,
  effective_date: '',
  end_date: null,
  status: '',
  description: null,
  notes: null,
};
