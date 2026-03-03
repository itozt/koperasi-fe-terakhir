export interface AssetCategoryProperty {
  category_code: string;
  category_name: string;
  description?: string;
  name?: string | null;
}

export const assetCategoryInitialState: AssetCategoryProperty = {
  category_code: '',
  category_name: '',
  description: '',
  name: null,
};
