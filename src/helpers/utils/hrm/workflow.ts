export interface workflowProperty {
  pkid?: number;
  employee_pkid: number | string;
  workflow_type: 'ONBOARDING' | 'OFFBOARDING';
  date: Date;
  urgency_days: number;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELED';
  notes?: string;
}

export type WorkflowUpdateProperty = Partial<Omit<workflowProperty, 'pkid'>>;

export const workflowInitialState: workflowProperty = {
  pkid: 0,
  employee_pkid: 0,
  workflow_type: 'ONBOARDING',
  date: new Date(),
  urgency_days: 0,
  status: 'ACTIVE',
  notes: '',
};
