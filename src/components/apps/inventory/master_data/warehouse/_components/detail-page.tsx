import { placeholders } from '@/constant/common_placeholder';
import { WarehouseProperty } from '@/helpers/utils/inventory/master_data/warehouse/warehouse';

interface IWarehouseProperty {
  data: WarehouseProperty;
}

const WarehouseDetailComponent = ({ data }: IWarehouseProperty) => {
  return (
    <div className='panel border-white-light h-full px-0'>
      <div className='p-5'>
        <div className='space-y-5'>
          <div>
            <label htmlFor='name'>
              Name <span style={{ color: 'red' }}>*</span>
            </label>
            <input
              id='name'
              name='name'
              type='text'
              placeholder='Insert Name'
              className='form-input'
              value={data.name || ''}
            />
          </div>
          <div>
            <label htmlFor='address'>
              Address <span style={{ color: 'red' }}>*</span>
            </label>
            <input
              id='address'
              name='address'
              type='text'
              placeholder='Insert Address'
              className='form-input'
              value={data.address || ''}
            />
          </div>
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
            <div>
              <label htmlFor='country'>
                Country<span style={{ color: 'red' }}>*</span>
              </label>
              <input
                id='country'
                name='country'
                type='text'
                placeholder='Insert country'
                className='form-input'
                value={data.country || ''}
              />
            </div>
            <div>
              <label htmlFor='state'>
                Province<span style={{ color: 'red' }}>*</span>
              </label>
              <input
                id='state'
                name='state'
                type='text'
                placeholder='Insert state'
                className='form-input'
                value={data.state || ''}
              />
            </div>
            <div>
              <label htmlFor='city'>
                City<span style={{ color: 'red' }}>*</span>
              </label>
              <input
                id='city'
                name='city'
                type='text'
                placeholder='Insert city'
                className='form-input'
                value={data.city || ''}
              />
            </div>
          </div>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label htmlFor='postal_code'>
                Postal Code <span style={{ color: 'red' }}>*</span>
              </label>
              <input
                id='postal_code'
                name='postal_code'
                type='text'
                placeholder={placeholders.address.postalCode}
                className='form-input'
                value={data.postal_code || ''}
              />
            </div>
            <div>
              <label htmlFor='contact_number'>Contact Number</label>
              <input
                id='contact_number'
                name='contact_number'
                type='text'
                placeholder={placeholders.address.postalCode}
                className='form-input'
                value={data.contact_number || ''}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WarehouseDetailComponent;
