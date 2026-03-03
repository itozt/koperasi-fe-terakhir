export interface PerformanceAttributes {
  pkid: number;
  employee_pkid: number;
  review_period_start: Date;
  review_period_end: Date;
  review_date: Date;
  reviewer_pkid: number;
  score?: number;
  rating?: number;
  goals_met?: number;
  goals_total?: number;
  strength_notes?: string;
  improvement_notes?: string;
  remarks?: string;
}

export const PerformanceInitialState: PerformanceAttributes = {
  pkid: 0,
  employee_pkid: 0,
  review_period_start: new Date(),
  review_period_end: new Date(),
  review_date: new Date(),
  reviewer_pkid: 0,
  score: undefined,
  rating: undefined,
  goals_met: undefined,
  goals_total: undefined,
  strength_notes: '',
  improvement_notes: '',
  remarks: '',
};
