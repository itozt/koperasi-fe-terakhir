export interface WorkCentreProperty {
  name: string | null;
  location: string | null;
  latitude?: number | null;
  longitude?: number | null;
  capacity: number | null;
  operating_hours: number | null;
  cost_per_hour: number | null;
  description?: string | null;
}

export const workCentreInitialState: WorkCentreProperty = {
  name: null,
  location: null,
  latitude: null,
  longitude: null,
  capacity: null,
  operating_hours: null,
  cost_per_hour: null,
  description: null,
};
