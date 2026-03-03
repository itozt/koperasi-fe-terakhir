export interface InputGeneralLedgerProperty {
  start_date: string | null;
  end_date: string | null;
  coa_id?: number | null;
}

export const inputGeneralLedgerInitialState: InputGeneralLedgerProperty = {
  start_date: null,
  end_date: null,
  coa_id: null,
};
