export interface RecruitmentRequestProperty {
  pkid?: number;
  code: string;
  position_pkid: number | string;
  department_pkid: number | string;
  requester_pkid: number | string;
  approver_pkid?: number | string | null;
  request_type: 'NEW_POSITION' | 'REPLACEMENT' | 'ADDITIONAL' | 'TEMPORARY';
  employment_type:
    | 'PERMANENT'
    | 'CONTRACT'
    | 'PROBATION'
    | 'OUTSOURCE'
    | 'INTERN';
  headcount_needed: number;
  filled_count: number;
  priority_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  expected_start_date: string; // ISO date string
  submission_deadline?: string | null; // ISO date string or null
  budget_allocation?: number | null;
  qualifications?: string;
  responsibilities?: string;
  requirements?: string;
  benefits?: string;
  recruitment_source: 'INTERNAL' | 'EXTERNAL' | 'BOTH';
  status:
    | 'DRAFT'
    | 'SUBMITTED'
    | 'APPROVED'
    | 'IN_PROGRESS'
    | 'ON_HOLD'
    | 'COMPLETED'
    | 'CANCELLED'
    | 'REJECTED';
  approval_date?: string | null;
  rejection_reason?: string | null;
  notes?: string | null;
  // Optionally, you can keep the Position object for display
  Position?: {
    pkid: number | null;
    name: string | null;
    description: string | null;
  };
  position?: {
    pkid: number;
    code: string;
    name: string;
    description?: string;
    department_pkid?: number;
    department?: {
      pkid: number;
      name: string;
    };
  };
  Employees?: Array<{
    pkid: number;
    fullname: string;
  }>;
}

export const recruitmentRequestInitialState: RecruitmentRequestProperty = {
  code: '',
  position_pkid: '',
  department_pkid: '',
  requester_pkid: '',
  approver_pkid: '',
  request_type: 'NEW_POSITION',
  employment_type: 'PERMANENT',
  headcount_needed: 1,
  filled_count: 0,
  priority_level: 'MEDIUM',
  expected_start_date: '',
  submission_deadline: '',
  budget_allocation: undefined,
  qualifications: '',
  responsibilities: '',
  requirements: '',
  benefits: '',
  recruitment_source: 'BOTH',
  status: 'DRAFT',
  approval_date: '',
  rejection_reason: '',
  notes: '',
  Position: {
    pkid: null,
    name: null,
    description: null,
  },
  position: {
    pkid: 0,
    code: '',
    name: '',
    description: '',
    department_pkid: 0,
    department: {
      pkid: 0,
      name: '',
    },
  },
  Employees: [],
};
