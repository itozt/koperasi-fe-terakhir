import {
  ChevronDown as IconCaretDown,
  Search as IconSearch,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import ReactDOM from 'react-dom';

import { getTranslation } from '@/lib/lang/i18n';

// Type guard for record with string keys
function isRecordWithCodeDesc(
  obj: unknown,
): obj is { code?: unknown; description?: unknown } {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    ('code' in obj || 'description' in obj)
  );
}

function getCode(item: unknown): string {
  if (isRecordWithCodeDesc(item) && typeof item.code === 'string')
    return item.code;
  if (isRecordWithCodeDesc(item) && typeof item.code !== 'undefined')
    return String(item.code);
  return '';
}

function getDescription(item: unknown): string {
  if (isRecordWithCodeDesc(item) && typeof item.description === 'string')
    return item.description;
  if (isRecordWithCodeDesc(item) && typeof item.description !== 'undefined')
    return String(item.description);
  return '';
}

export interface DropdownApiSearchProps<ApiItemType> {
  label?: string;
  value?: string;
  onChange?: (selected: ApiItemType | string | null) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  /**
   * Optionally set the width of the select field (e.g., 'w-64', 'w-full', 'max-w-md', or any Tailwind/custom class)
   */
  width?: string;
  /**
   * Optionally set the width of the dropdown menu (e.g., 300, '400px', 'w-64', etc)
   */
  dropdownMenuWidth?: number | string;
  /**
   * Pass the hook which returns { data, isLoading, error }
   * (data: { data: ApiItemType[] } or customize via getOptions)
   */
  useApiHook: () => { data?: unknown; isLoading: boolean; error?: unknown };
  /**
   * Optionally extract the array of items from hook response (default: data.data)
   */
  getOptions?: (apiResponse: unknown) => ApiItemType[];
  /**
   * How to display selected value (default: code + description)
   */
  getLabel?: (item: ApiItemType) => string;
  /**
   * Optional custom renderer for the right part of each option row in the menu.
   * If provided, it will be used instead of getLabel()/getDescription() for the right side.
   */
  renderOptionRight?: (item: ApiItemType) => React.ReactNode;
  /**
   * How to identify the selected value (default: item.code)
   * Used for highlighting the selected item
   */
  getValue?: (item: ApiItemType) => string;
  /**
   * How to filter items by search (default: code or description includes)
   */
  searchFilter?: (item: ApiItemType, search: string) => boolean;
  /**
   * Allow custom/manual input outside options list.
   */
  allowCustomInput?: boolean;
  /**
   * Custom render for custom value label (used when allowCustomInput is true)
   */
  customValueLabel?: (inputValue: string) => string;
}

function DropdownApiSearch<ApiItemType>({
  label,
  value,
  onChange,
  placeholder,
  className,
  disabled,
  width,
  dropdownMenuWidth,
  useApiHook,
  getOptions = (res: unknown) => {
    if (res && typeof res === 'object' && res !== null && 'data' in res) {
      const dataVal = (res as Record<string, unknown>).data;
      if (Array.isArray(dataVal)) return dataVal as ApiItemType[];
    }
    return [];
  },
  getLabel = (item: ApiItemType) => {
    const code = getCode(item);
    const desc = getDescription(item);
    if (code || desc) return `${code}${code && desc ? ' - ' : ''}${desc}`;
    return String(item);
  },
  renderOptionRight,
  getValue = (item: ApiItemType) => {
    const code = getCode(item);
    return code || String(item);
  },
  searchFilter = (item: ApiItemType, search: string) => {
    const s = search.toLowerCase();
    const code = getCode(item).toLowerCase();
    const desc = getDescription(item).toLowerCase();
    return (
      code.includes(s) ||
      desc.includes(s) ||
      String(item).toLowerCase().includes(s)
    );
  },
  allowCustomInput = false,
  customValueLabel,
}: DropdownApiSearchProps<ApiItemType>) {
  const { t } = getTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [inputValue, setInputValue] = useState('');
  const { data, isLoading } = useApiHook();
  // (debug logs removed)
  const containerRef = useRef<HTMLDivElement>(null);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const inputRef = useRef<HTMLInputElement>(null);

  // Memoized and filtered options
  const options: ApiItemType[] = useMemo(() => {
    const arr: ApiItemType[] = getOptions(data);
    // computed options
    if (!search.trim()) return arr;
    return arr.filter(item => searchFilter(item, search));
  }, [data, search, getOptions, searchFilter]);

  // Find currently selected
  const selected = useMemo(
    () => options.find(item => getValue(item) === value) ?? null,
    [options, value, getValue],
  );

  // (debug logs removed)

  // For manual input: find if input matches any option (by value)
  const matchedOption = useMemo(
    () => options.find(item => getValue(item) === inputValue),
    [options, inputValue, getValue],
  );

  // Keep inputValue in sync with value/selected
  useEffect(() => {
    if (
      allowCustomInput &&
      typeof value === 'string' &&
      (!selected || getValue(selected) !== value)
    ) {
      setInputValue(value);
    } else if (selected) {
      setInputValue(getLabel(selected));
    } else {
      setInputValue('');
    }
    // eslint-disable-next-line
  }, [value, selected]);

  const handleSelect = (item: ApiItemType | string) => {
    setOpen(false);
    if (typeof item === 'string') {
      setInputValue(item);
      onChange?.(item);
    } else {
      setInputValue(getLabel(item));
      onChange?.(item);
    }
  };

  const handleClear = () => {
    setOpen(false);
    setInputValue('');
    onChange?.(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setInputValue(e.target.value);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (matchedOption) handleSelect(matchedOption);
      else if (allowCustomInput && inputValue) handleSelect(inputValue);
    }
  };

  // Effect to position dropdown in portal, recalc on open, scroll, resize, and close on outside click
  useEffect(() => {
    function updateDropdownPosition() {
      if (open && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setDropdownStyle({
          position: 'fixed',
          top: rect.bottom + 8,
          left: rect.left,
          width:
            dropdownMenuWidth !== undefined
              ? typeof dropdownMenuWidth === 'number'
                ? dropdownMenuWidth
                : dropdownMenuWidth
              : rect.width,
          zIndex: 100001,
        });
      }
    }
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (!open) return;
      const target = event.target as Node;
      const dropdownEl = document.getElementById('dropdown-api-search-menu');
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        dropdownEl &&
        !dropdownEl.contains(target)
      ) {
        setOpen(false);
      }
    }
    updateDropdownPosition();
    if (open) {
      window.addEventListener('scroll', updateDropdownPosition, true);
      window.addEventListener('resize', updateDropdownPosition);
      document.addEventListener(
        'mousedown',
        handleClickOutside as EventListener,
      );
      document.addEventListener(
        'touchstart',
        handleClickOutside as EventListener,
      );
    }
    return () => {
      window.removeEventListener('scroll', updateDropdownPosition, true);
      window.removeEventListener('resize', updateDropdownPosition);
      document.removeEventListener(
        'mousedown',
        handleClickOutside as EventListener,
      );
      document.removeEventListener(
        'touchstart',
        handleClickOutside as EventListener,
      );
    };
  }, [open, dropdownMenuWidth]);

  // Focus input without causing page scroll jump
  useEffect(() => {
    if (open) {
      const x = window.scrollX;
      const y = window.scrollY;
      requestAnimationFrame(() => {
        if (inputRef.current) {
          try {
            inputRef.current.focus({ preventScroll: true });
          } catch {
            inputRef.current.focus();
          }
          // Restore scroll in case browser still scrolled
          if (window.scrollY !== y) window.scrollTo(x, y);
        }
      });
    }
  }, [open]);

  const dropdownMenu = (
    <div
      id='dropdown-api-search-menu'
      style={dropdownStyle}
      className='bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 animate-fade-in-down'
    >
      <div className='p-2 border-b border-gray-100 dark:border-gray-700 flex items-center gap-2 sticky top-0 bg-white dark:bg-gray-800 rounded-t-lg '>
        <IconSearch className='h-4 w-4 text-gray-400' />
        <input
          ref={inputRef}
          type='text'
          className='form-input w-full px-2 py-1 bg-transparent border-0 focus:ring-0 text-sm'
          placeholder={t('search') + '...'}
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleInputKeyDown}
          aria-label={t('search')}
        />
      </div>
      <ul className='max-h-56 overflow-y-auto py-1 rounded-b-lg'>
        {isLoading && (
          <li className='py-2 px-4 text-gray-400 text-center'>
            {t('loading')}...
          </li>
        )}
        {!isLoading && options.length === 0 && (
          <li className='py-2 px-4 text-gray-400 text-center'>
            {t('no_data_found')}
          </li>
        )}
        {!isLoading &&
          options.map((item, i) => (
            <li
              key={getValue(item) ?? i}
              className={`px-4 py-2 hover:bg-blue-50 dark:hover:bg-blue-900 cursor-pointer transition rounded flex items-center gap-2 rounded-b-lg${
                value === getValue(item)
                  ? 'bg-blue-100 dark:bg-blue-800 font-semibold'
                  : ''
              }`}
              onClick={() => handleSelect(item)}
              role='option'
              aria-selected={value === getValue(item)}
            >
              <span className='text-blue-600 dark:text-blue-300 font-mono'>
                {getCode(item) || getValue(item)}
              </span>
              <span className='flex-1 text-gray-700 dark:text-gray-100'>
                {renderOptionRight
                  ? renderOptionRight(item)
                  : getDescription(item) || getLabel(item)}
              </span>
            </li>
          ))}
        {/* Custom input option */}
        {allowCustomInput && inputValue && !matchedOption && (
          <li
            className='px-4 py-2 cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900 text-blue-600 dark:text-blue-300'
            onClick={() => handleSelect(inputValue)}
            role='option'
            aria-selected={value === inputValue}
          >
            {customValueLabel
              ? customValueLabel(inputValue)
              : `Gunakan: "${inputValue}"`}
          </li>
        )}
      </ul>
    </div>
  );

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${width ? width : 'max-w-xs'} ${
        className ?? ''
      }`}
    >
      {label && (
        <label className='block mb-1 text-sm font-medium text-gray-700 dark:text-gray-200'>
          {label}
        </label>
      )}
      <div
        tabIndex={0}
        className={`flex items-center border rounded-lg px-3 py-2 bg-white dark:bg-gray-800 dark:border-gray-700 shadow-sm transition ${
          disabled
            ? 'opacity-60 pointer-events-none'
            : 'cursor-pointer hover:shadow-md'
        } ${open ? 'ring-2 ring-blue-500' : ''}`}
        onClick={() => setOpen(v => !v)}
        aria-haspopup='listbox'
        aria-expanded={open}
      >
        <span className='flex-1 truncate text-gray-800 dark:text-gray-100'>
          {selected
            ? getLabel(selected)
            : allowCustomInput && typeof value === 'string' && value
              ? value
              : (placeholder ?? t('choose_option'))}
        </span>
        {((selected && !allowCustomInput) || (allowCustomInput && value)) && (
          <button
            type='button'
            onClick={e => {
              e.stopPropagation();
              handleClear();
            }}
            className='text-gray-400 hover:text-red-500 px-1'
            aria-label={t('clear_selection')}
            tabIndex={-1}
          >
            ×
          </button>
        )}
        <IconCaretDown
          className={`ml-2 h-5 w-5 text-gray-400 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </div>
      {open && typeof window !== 'undefined' && document.body
        ? ReactDOM.createPortal(dropdownMenu, document.body)
        : null}
    </div>
  );
}

export default DropdownApiSearch;
