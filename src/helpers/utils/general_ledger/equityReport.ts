export interface InputEquityProperty {
  start_date: string | null;
  end_date: number | null;
}

export const inputEquityInitialState: InputEquityProperty = {
  start_date: null,
  end_date: null,
};
