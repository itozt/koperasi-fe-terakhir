export const isMachineActive = [
  { label: 'Active', value: 'true' },
  { label: 'Inactive', value: 'false' },
];
export interface MachineProperty {
  asset_pkid: number | null;
  work_centre_pkid: string | null;
  status: string | null;
  waiting_time_hours: number | null;
  last_used_date: string | null;
  waiting_time_minutes: number | null;
  cost_per_hour: number | null;
  description: string | null;
  is_active: boolean | null;
}

export const machineInitialState: MachineProperty = {
  asset_pkid: null,
  work_centre_pkid: null,
  description: null,
  cost_per_hour: null,
  status: null,
  waiting_time_hours: null,
  waiting_time_minutes: null,
  last_used_date: null,
  is_active: null,
};
