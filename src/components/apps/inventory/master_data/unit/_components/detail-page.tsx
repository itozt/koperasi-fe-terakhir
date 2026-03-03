import Select from 'react-select';

import { formatQuantityDisplay } from '@/helpers/utils/common/sanitazion';
import {
  UnitCategory,
  UnitProperty,
} from '@/helpers/utils/inventory/master_data/unit/unit';

interface IUnitProperty {
  data: UnitProperty;
}

const UnitDetailComponent = ({ data }: IUnitProperty) => {
  return (
    <div className='panel border-white-light h-full px-0'>
      <div className='p-5'>
        <div className='space-y-5'>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label htmlFor='code'>Code</label>
              <input
                id='code'
                name='code'
                type='text'
                placeholder='Insert Code'
                className='form-input'
                value={data.code || ''}
              />
            </div>
            <div>
              <label htmlFor='name'>Name</label>
              <input
                id='name'
                name='name'
                type='text'
                placeholder='Insert Name'
                className='form-input'
                value={data.name || ''}
              />
            </div>
          </div>
          <div className='grid grid-cols-3 gap-4'>
            <div>
              <label htmlFor='symbol'>Symbol</label>
              <input
                id='symbol'
                name='symbol'
                type='text'
                placeholder='Insert Symbol'
                className='form-input'
                value={data.symbol || ''}
              />
            </div>
            <div>
              <label htmlFor='conversion_factor'>Conversion Factor</label>
              <input
                id='conversion_factor'
                name='conversion_factor'
                type='text'
                placeholder='Insert Conversion Factor'
                className='form-input'
                value={formatQuantityDisplay(data.conversion_factor ?? 0)}
              />
            </div>
            <div>
              <label htmlFor='category'>Category</label>
              <Select
                id='category'
                name='category'
                placeholder='Select Category'
                className='basic-single'
                isSearchable={true}
                isClearable={true}
                maxMenuHeight={150}
                menuPlacement='top'
                styles={{
                  menu: provided => ({
                    ...provided,
                    zIndex: 9999, // Set a high z-index value
                  }),
                }}
                value={
                  data.category
                    ? {
                        value: data.category,
                        label: data.category,
                      }
                    : {
                        value: UnitCategory.WEIGHT,
                        label: UnitCategory.WEIGHT,
                      }
                }
              />
            </div>
          </div>
          <div>
            <label htmlFor='description'>Description</label>
            <textarea
              id='description'
              name='description'
              // type='text'
              placeholder='Insert Description'
              className='form-input'
              value={data.description || ''}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default UnitDetailComponent;
