export interface FamilyMemberProperty {
  pkid: number;
  code: string;
  employee_pkid: number;

  // Personal Information
  name: string;
  nik?: string | null;
  relationship_type: string;
  relationship_detail: string;
  gender: string;
  birth_place?: string | null;
  birth_date: Date | string;
  marital_status?: string | null;

  // Education & Employment
  education_level?: string | null;
  education_institution?: string | null;
  employment_status: string;
  occupation?: string | null;
  employer?: string | null;

  // Tax Related
  is_dependent: boolean;
  tax_effectiveness_date?: Date | string | null;
  tax_end_date?: Date | string | null;

  // Document References
  ktp_url?: string | null;
  kk_url?: string | null;
  birth_certificate_url?: string | null;
  marriage_certificate_url?: string | null;
  unemployment_proof_url?: string | null;

  // Status & Notes
  status: string;
  notes?: string | null;
}

export const familyMemberInitialState: FamilyMemberProperty = {
  pkid: 0,
  code: '',
  employee_pkid: 0,
  name: '',
  nik: null,
  relationship_type: '',
  relationship_detail: '',
  gender: '',
  birth_place: null,
  birth_date: '',
  marital_status: null,
  education_level: null,
  education_institution: null,
  employment_status: '',
  occupation: null,
  employer: null,
  is_dependent: false,
  tax_effectiveness_date: null,
  tax_end_date: null,
  ktp_url: null,
  kk_url: null,
  birth_certificate_url: null,
  marriage_certificate_url: null,
  unemployment_proof_url: null,
  status: '',
  notes: null,
};
