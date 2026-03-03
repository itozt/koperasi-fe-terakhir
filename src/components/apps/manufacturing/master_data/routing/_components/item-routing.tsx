import { MdDeleteOutline } from 'react-icons/md';
import Select from 'react-select';

import { getTranslation } from '@/lib/lang/i18n';
import { useGetAllOperation } from '@/hooks/manufacturing/operation/useGetAllOperation';

interface ItemRoutingProperty {
  name: string | null;
  order_sequence: number | null;
  operation_pkid: number | null;
  handleDelete: () => void;
  handleOnChange: (
    value: string | number | boolean | Date | null,
    key: string,
    index: number,
  ) => void;
  index: number;
  length: number;
}
interface OptionSelect {
  pkid: string | number;
  name: string | number;
}

const ItemRoutingComponent = ({
  name,
  order_sequence,
  operation_pkid,
  handleDelete,
  handleOnChange,
  index,
  length,
}: ItemRoutingProperty) => {
  const { t } = getTranslation();
  const { data: listOperation } = useGetAllOperation();

  return (
    <div className='grid grid-cols-[1fr_auto] items-start gap-4'>
      {/* Bagian Form */}
      <div className='grid grid-cols-3 items-center gap-4'>
        <div>
          <label htmlFor={`order_sequence-${index}`}>
            {t('form_mf_routing_order_sequence')}
          </label>
          <input
            id={`order_sequence-${index}`}
            name={`order_sequence-${index}`}
            type='text'
            placeholder='Order_sequence ke'
            className='form-input'
            onChange={e =>
              handleOnChange(e.target.value, 'order_sequence', index)
            }
            value={order_sequence || ''}
          />
        </div>
        <div>
          <label htmlFor={`name-${index}`}>{t('form_mf_routing_name')}</label>
          <input
            id={`name-${index}`}
            name={`name-${index}`}
            type='text'
            placeholder='Nama Routing'
            className='form-input'
            onChange={e => handleOnChange(e.target.value, 'name', index)}
            value={name || ''}
          />
        </div>
        <div>
          <label htmlFor={`operation_pkid-${index}`}>
            {t('form_mf_routing_operation')}
          </label>
          <Select
            id={`operation_pkid-${index}`}
            name={`operation_pkid-${index}`}
            placeholder='Pilih Operatoin'
            className='basic-single'
            options={listOperation?.map((item: OptionSelect) => ({
              value: item.pkid,
              label: item.name,
            }))}
            isSearchable={true}
            isClearable={true}
            maxMenuHeight={150}
            menuPlacement='top'
            styles={{
              menu: provided => ({
                ...provided,
                zIndex: 9999,
              }),
            }}
            value={
              operation_pkid
                ? {
                    value: operation_pkid,
                    label:
                      listOperation?.find(
                        (item: OptionSelect) => item.pkid === operation_pkid,
                      )?.name ?? '',
                  }
                : null
            }
            onChange={selectedOption =>
              handleOnChange(
                selectedOption?.value ?? null,
                'operation_pkid',
                index,
              )
            }
          />
        </div>
      </div>
      <div className='flex items-center justify-center pt-8'>
        <button
          type='button'
          className='btn btn-danger flex h-[36px] w-[36px] items-center justify-center p-0'
          onClick={handleDelete}
          disabled={length === 1}
        >
          <MdDeleteOutline size={20} />
        </button>
      </div>
    </div>
  );
};

export default ItemRoutingComponent;
