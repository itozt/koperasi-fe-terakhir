export interface InputOverheadManufactureProperty {
  start_date: string;
  end_date: string;
  work_centre_pkid?: number; // Optional, 0 or undefined means all
}

export const inputOverheadManufactureInitialState: InputOverheadManufactureProperty =
  {
    start_date: '',
    end_date: '',
    work_centre_pkid: 0,
  };

export interface OverheadManufactureProperty {
  name: string;
  price: number;
  coa_pkid: number;
  percentage: number;
  machine_pkid: number;
  result_price: number;
}
