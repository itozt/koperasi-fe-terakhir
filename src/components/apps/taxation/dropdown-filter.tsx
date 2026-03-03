import { ChevronDown as IconCaretDown } from 'lucide-react';
import React, { ReactNode } from 'react';

import { getTranslation } from '@/lib/lang/i18n';

import Dropdown from '@/components/dropdown';

export type FilterCheckboxConfig = {
  key: string;
  checked: boolean;
  label: string | ReactNode;
  onChange: (v: boolean) => void;
  disabled?: boolean;
};

interface DropdownFilterProps {
  filterCheckboxes?: FilterCheckboxConfig[];
  includeDeleted?: boolean;
  onlyDeleted?: boolean;
  setIncludeDeleted?: (v: boolean) => void;
  setOnlyDeleted?: (v: boolean) => void;
  children?: ReactNode;
  placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
  buttonLabel?: ReactNode;
}

const DropdownFilter: React.FC<DropdownFilterProps> = ({
  filterCheckboxes,
  includeDeleted,
  onlyDeleted,
  setIncludeDeleted,
  setOnlyDeleted,
  children,
  placement = 'bottom-start',
  buttonLabel,
}) => {
  const { t } = getTranslation();

  const defaultCheckboxes: FilterCheckboxConfig[] = [
    {
      key: 'includeDeleted',
      checked: !!includeDeleted,
      label: t('include_deleted'),
      onChange: v => setIncludeDeleted?.(v),
      disabled: !!onlyDeleted,
    },
    {
      key: 'onlyDeleted',
      checked: !!onlyDeleted,
      label: t('only_deleted'),
      onChange: v => {
        setOnlyDeleted?.(v);
        if (v) setIncludeDeleted?.(true);
      },
    },
  ];

  const checkboxesToRender = [
    ...defaultCheckboxes,
    ...(filterCheckboxes ?? []),
  ];

  return (
    <div
      key='columns'
      className='z-10 flex flex-col gap-5 md:flex-row md:items-center'
    >
      <div className='dropdown'>
        <Dropdown
          placement={placement}
          btnClassName='!flex items-center border font-semibold border-white-light dark:border-gray-700 rounded-md px-4 py-2 text-sm dark:bg-gray-800 dark:text-white-dark'
          button={
            <>
              {buttonLabel ?? (
                <>
                  <span className='ltr:mr-1 rtl:ml-1'>{t('filter')}</span>
                  <IconCaretDown className='h-5 w-5' />
                </>
              )}
            </>
          }
        >
          <ul className='!min-w-[220px] dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700 px-1 py-1'>
            {checkboxesToRender.map(cfg => (
              <li
                className='flex flex-col'
                key={cfg.key}
                onClick={e => e.stopPropagation()}
              >
                <div className='flex items-center px-4 py-1'>
                  <label className='mb-0 cursor-pointer flex items-center'>
                    <input
                      type='checkbox'
                      checked={cfg.checked}
                      className='form-checkbox'
                      onChange={e => cfg.onChange(e.target.checked)}
                      disabled={cfg.disabled}
                    />
                    <span className='ltr:ml-2 rtl:mr-2'>{cfg.label}</span>
                  </label>
                </div>
              </li>
            ))}
            {children}
          </ul>
        </Dropdown>
      </div>
    </div>
  );
};

export default DropdownFilter;
