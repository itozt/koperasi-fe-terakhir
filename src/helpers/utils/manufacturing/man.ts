export const ManSkillStatus = [
  { label: 'Active', value: 'true' },
  { label: 'Inactive', value: 'false' },
];
export interface ManProperty {
  skill: string | null;
  position: string | null;
  asset_pkid: number | null;
  cost_per_hour: number | null;
  description: string | null;
  status: string | null;
}

export const manInitialState: ManProperty = {
  skill: null,
  position: null,
  asset_pkid: null,
  cost_per_hour: null,
  description: null,
  status: null,
};
