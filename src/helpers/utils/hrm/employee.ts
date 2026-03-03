export interface EmployeeProperty {
  pkid: number;
  code: string;
  // user_pkid?: number;
  recruitment_request_pkid?: number | null;
  hiring_type: string; // Use HiringType if you have a type/enum
  hiring_notes?: string | null;
  position_pkid?: number | null;
  department_pkid?: number | null;
  salary_grade_pkid?: number | null;
  work_shift_pkid?: number | null; // Work shift assignment
  employee_category: EmployeeCategory; //
  // tax_pkid?: number | null;
  // tax_credential_pkid?: number | null;
  tax_calculation_method: string; // Use TaxCalculationMethod if you have a type/enum
  tax_period_start?: Date | string | null;
  tax_period_end?: Date | string | null;
  tax_notes?: string | null;
  ptkp_pkid?: number | null;
  amal_pkid?: number | null;
  asuransi_pkid?: number | null;
  fullname: string;
  birth_place?: string | null;
  birth_date?: Date | string | null;
  gender: string; // Use Gender if you have a type/enum
  marital_status: string; // Use MaritalStatus if you have a type/enum
  religion?: string | null;
  blood_type?: string | null; // Use BloodType if you have a type/enum
  email: string;
  phone: string;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
  emergency_contact_relation?: string | null;
  address: string;
  city: string;
  province: string;
  postal_code?: string | null;
  country: string;
  nik: string;
  npwp?: string | null;
  bpjs_kesehatan?: string | null;
  bpjs_ketenagakerjaan?: string | null;
  education_level: string; // Use EducationLevel if you have a type/enum
  education_major?: string | null;
  education_institution?: string | null;
  education_graduation_year?: number | null;
  employment_status: string; // Use EmploymentStatus if you have a type/enum
  employee_status: string; // Use EmployeeStatus if you have a type/enum
  join_date: Date | string;
  contract_start_date?: Date | string | null;
  contract_end_date?: Date | string | null;
  termination_date?: Date | string | null;
  years_of_service: number;
  tax_status: string; // Use TaxStatus if you have a type/enum
  ptkp_status: string; // Use PTKPStatus if you have a type/enum
  ptkp_status_notes?: string | null;
  profile_photo_url?: string | null;
  signature_url?: string | null;
  ktp_url?: string | null;
  kartu_keluarga_url?: string | null;
  ijazah_url?: string | null;
  tax_documents_url?: string | null;
  notes?: string | null;
}

// Employee option arrays
export const hiringTypeOptions = [
  { value: 'RECRUITMENT', label: 'Recruitment' },
  { value: 'DIRECT_HIRE', label: 'Direct Hire' },
  { value: 'OWNER', label: 'Owner' },
  { value: 'TRANSFER', label: 'Transfer' },
  { value: 'ACQUISITION', label: 'Acquisition' },
];

export const employeeCategoryOptions = [
  { value: 'WHITE_COLLAR', label: 'White Collar' },
  { value: 'BLUE_COLLAR', label: 'Blue Collar' },
  { value: 'MANAGEMENT', label: 'Management' },
  { value: 'EXECUTIVE', label: 'Executive' },
  { value: 'OUTSOURCE', label: 'Outsource' },
];

export const taxCalculationMethodOptions = [
  { value: 'GROSS', label: 'Gross' },
  { value: 'GROSS_UP', label: 'Gross Up' },
  { value: 'NET', label: 'Net' },
];

export const maritalStatusOptions = [
  { value: 'SINGLE', label: 'Single' },
  { value: 'MARRIED', label: 'Married' },
  { value: 'DIVORCED', label: 'Divorced' },
  { value: 'WIDOWED', label: 'Widowed' },
];

export const genderOptions = [
  { value: 'MALE', label: 'Laki-laki' },
  { value: 'FEMALE', label: 'Perempuan' },
];

export const educationLevelOptions = [
  { value: 'SD', label: 'SD' },
  { value: 'SMP', label: 'SMP' },
  { value: 'SMA/SMK', label: 'SMA/SMK' },
  { value: 'D1', label: 'D1' },
  { value: 'D2', label: 'D2' },
  { value: 'D3', label: 'D3' },
  { value: 'D4', label: 'D4' },
  { value: 'S1', label: 'S1' },
  { value: 'S2', label: 'S2' },
  { value: 'S3', label: 'S3' },
];

export const employmentStatusOptions = [
  { value: 'PERMANENT', label: 'Permanent' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'PROBATION', label: 'Probation' },
  { value: 'INTERN', label: 'Intern' },
];

export const employeeStatusOptions = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'ON_LEAVE', label: 'On Leave' },
  { value: 'SUSPENDED', label: 'Suspended' },
  { value: 'TERMINATED', label: 'Terminated' },
  { value: 'ON_BOARDING', label: 'On Boarding' },
  { value: 'OFF_BOARDING', label: 'Off Boarding' },
];

export const taxStatusOptions = [
  { value: 'REGISTERED', label: 'Registered' },
  { value: 'UNREGISTERED', label: 'Unregistered' },
  { value: 'FOREIGNER', label: 'Foreigner' },
];

export const ptkpStatusOptions = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'VERIFIED', label: 'Verified' },
  { value: 'ISSUE', label: 'Issue' },
  { value: 'REJECTED', label: 'Rejected' },
];

export enum EmployeeCategory {
  WHITE_COLLAR = 'WHITE_COLLAR',
  BLUE_COLLAR = 'BLUE_COLLAR',
  MANAGEMENT = 'MANAGEMENT',
  EXECUTIVE = 'EXECUTIVE',
  OUTSOURCE = 'OUTSOURCE',
}

export const employeeInitialState: EmployeeProperty = {
  pkid: 0,
  code: '',
  recruitment_request_pkid: null,
  hiring_type: '',
  hiring_notes: null,
  position_pkid: null,
  department_pkid: null,
  salary_grade_pkid: null,
  work_shift_pkid: null, // Work shift assignment
  employee_category: EmployeeCategory.WHITE_COLLAR,
  tax_calculation_method: '',
  tax_period_start: null,
  tax_period_end: null,
  tax_notes: null,
  ptkp_pkid: null,
  amal_pkid: null,
  asuransi_pkid: null,
  fullname: '',
  birth_place: null,
  birth_date: null,
  gender: '',
  marital_status: '',
  religion: null,
  blood_type: null,
  email: '',
  phone: '',
  emergency_contact_name: null,
  emergency_contact_phone: null,
  emergency_contact_relation: null,
  address: '',
  city: '',
  province: '',
  postal_code: null,
  country: '',
  nik: '',
  npwp: null,
  bpjs_kesehatan: null,
  bpjs_ketenagakerjaan: null,
  education_level: '',
  education_major: null,
  education_institution: null,
  education_graduation_year: null,
  employment_status: '',
  employee_status: '',
  join_date: '',
  contract_start_date: null,
  contract_end_date: null,
  termination_date: null,
  years_of_service: 0,
  tax_status: '',
  ptkp_status: '',
  ptkp_status_notes: null,
  profile_photo_url: null,
  signature_url: null,
  ktp_url: null,
  kartu_keluarga_url: null,
  ijazah_url: null,
  tax_documents_url: null,
  notes: null,
};
