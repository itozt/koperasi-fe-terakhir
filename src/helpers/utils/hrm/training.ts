export interface TrainingAttributes {
  pkid: number;
  code: string;
  title: string;
  description?: string;
  training_type?: string;
  start_date: Date;
  end_date: Date;
  location?: string;
  provider?: 'internal' | 'external';
}

export type TrainingCreateAttributes = Omit<TrainingAttributes, 'pkid'>;

export const trainingInitialState: TrainingAttributes = {
  pkid: 0,
  code: '',
  title: '',
  description: '',
  training_type: '',
  start_date: new Date(),
  end_date: new Date(),
  location: '',
  provider: 'internal',
};
