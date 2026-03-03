export interface TrainingEnrollmentProperty {
  pkid: number | string;
  training_pkid: number | string;
  employee_pkid: number | string;
  status: 'ONGOING' | 'COMPLETED';
  score?: number;
  certificate_url?: string; // URL or path to the certificate file
  remarks?: string; // Additional comments or notes
}

export const trainingEnrollmentInitialState: TrainingEnrollmentProperty = {
  pkid: 0,
  training_pkid: 0,
  employee_pkid: 0,
  status: 'ONGOING',
  score: undefined,
  certificate_url: '',
  remarks: '',
};
