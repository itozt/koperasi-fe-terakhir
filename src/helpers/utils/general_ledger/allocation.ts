export interface AllocationItem {
  id?: number;
  source_coa_id: number;
  source_coa_name?: string;
  target_coa_id: number;
  target_coa_name?: string;
  percentage: number;
  amount: number;
  description: string;
}

export interface InputAllocationProperty {
  date: Date | null;
  allocations: AllocationItem[];
}

export const inputAllocationInitialState: InputAllocationProperty = {
  date: null,
  allocations: [],
};
