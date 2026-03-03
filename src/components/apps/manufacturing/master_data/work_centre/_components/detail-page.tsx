import GoogleMapComponent from '@/components/commons/map-input';
import PriceInput from '@/components/commons/price-input';
import QuantityInput from '@/components/commons/quantity-input';

import { WorkCentreProperty } from '@/helpers/utils/manufacturing/work_centre';
interface WorkCentreDetail {
  data: WorkCentreProperty;
}
const WorkCentreDetailComponent = ({ data }: WorkCentreDetail) => {
  return (
    <div className='panel border-white-light h-full px-0'>
      <div className='p-5'>
        <div className='space-y-5'>
          <div>
            <label htmlFor='name'>Nama Work Center</label>
            <input
              id='name'
              name='name'
              type='text'
              placeholder='Nama Work Centre'
              className='form-input'
              value={data.name || ''}
            />
          </div>
          <div>
            <label htmlFor='name'>Location Map</label>
            <GoogleMapComponent
              defaultLocation={
                data.latitude && data.longitude
                  ? {
                      lat: Number(data.latitude),
                      lng: Number(data.longitude),
                    }
                  : undefined
              }
            />
          </div>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label htmlFor='latitude'>Latitude</label>
              <input
                id='latitude'
                name='latitude'
                type='number'
                readOnly
                placeholder='Latitude'
                className='form-input'
                value={data.latitude || ''}
              />
            </div>
            <div>
              <label htmlFor='longitude'>Longitude</label>
              <input
                id='longitude'
                name='longitude'
                type='number'
                readOnly
                placeholder='Longitude'
                className='form-input'
                value={data.longitude || ''}
              />
            </div>
          </div>
          <div>
            <label htmlFor='location'>Lokasi</label>
            <textarea
              id='location'
              name='location'
              placeholder='Lokasi Work Centre'
              className='form-input'
              value={data.location || ''}
            />
          </div>
          <div className='grid grid-cols-3 gap-4'>
            <div>
              <label htmlFor='cost_per_hour'>Cost Per Hour</label>
              <PriceInput
                currencyCode='IDR'
                placeholder='Cost Per Hour'
                value={data.cost_per_hour?.toString() ?? ''}
                isDisabled={false}
              />
            </div>
            <div>
              <label htmlFor='operating_hours'>Operating Hours</label>
              <QuantityInput
                quantityUnit='hour'
                isDisabled={true}
                placeholder='Operating Hours'
                value={data.operating_hours?.toString() ?? ''}
              />
            </div>
            <div>
              <label htmlFor='capacity'>Capacity</label>
              <QuantityInput
                quantityUnit='hour'
                isDisabled={true}
                placeholder='Operating Hours'
                value={data.capacity?.toString() ?? ''}
              />
            </div>
          </div>
          <div className='col-span-3'>
            <label htmlFor='description'>Description</label>
            <textarea
              id='description'
              className='form-textarea mt-1 block w-full'
              rows={3}
              readOnly
              placeholder='Description'
              maxLength={255}
              value={data.description || ''}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkCentreDetailComponent;
