import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { FiscalTypeProperty } from '@/helpers/utils/fixed_asset/fiscal_type';
interface FiscalTypeDetail {
  data: FiscalTypeProperty;
}
const FiscalTypeDetailComponent = ({ data }: FiscalTypeDetail) => {
  return (
    <div className='panel border-white-light h-full px-0'>
      <div className='p-5'>
        <div className='space-y-5'>
          <div>
            <label htmlFor='name'>
              Nama<span style={{ color: 'red' }}>*</span>
            </label>
            <input
              id='name'
              name='name'
              type='text'
              placeholder='Nama'
              className='form-input'
              value={data.name || ''}
              disabled
            />
          </div>
          <div>
            <label htmlFor='estimated_life'>
              Perkiraan Umur Manfaat
              <span style={{ color: 'red' }}>*</span>
            </label>
            <input
              id='estimated_life'
              name='estimated_life'
              type='text'
              placeholder='Perkiraan Umur Manfaat'
              className='form-input'
              value={data.estimated_life || ''}
              disabled
            />
          </div>
          <div>
            <label htmlFor='depreciation_method'>
              Metode Depresiasi
              <span style={{ color: 'red' }}>*</span>
            </label>
            <Select value={data.depreciation_method || ''} disabled>
              <SelectTrigger id='depreciation_method' className='h-10'>
                <SelectValue placeholder='Pilih Metode Depresiasi' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='Garis Lurus'>Garis Lurus</SelectItem>
                <SelectItem value='Saldo Menurun'>Saldo Menurun</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FiscalTypeDetailComponent;
