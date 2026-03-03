import React, { useEffect, useState } from 'react';
import Select, { SingleValue } from 'react-select';
import MaskedInput from 'react-text-mask';

import { countriesCode } from '@/constant/countries-code';

// Define the CountryCode interface
interface CountryCode {
  label: string;
  value: string;
  code: string;
}

interface PhoneNumberInputProps {
  value: string;
  onChange?: (value: string) => void;
  placeholder?: string;
}

const PhoneNumberInput: React.FC<PhoneNumberInputProps> = ({
  value,
  onChange,
  placeholder = '856-555-550-909',
}) => {
  // Set the default selected country based on the value prefix
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>(
    countriesCode.find(country => value.startsWith(country.value)) ||
      countriesCode[0],
  );

  const handleCountryChange = (newValue: SingleValue<CountryCode>) => {
    if (newValue) {
      setSelectedCountry(newValue); // Update the selected country
      onChange?.(`${newValue.value}-`); // Update the full value with country code
    }
  };

  const getPhoneMask = () => {
    // Maximum 15 digits excluding the country code
    return Array(15)
      .fill(/\d/)
      .reduce(
        (acc, digit, index) => {
          if (index === 3 || index === 7 || index === 11) acc.push('-');
          acc.push(digit);
          return acc;
        },
        [] as (RegExp | string)[],
      );
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const phoneNumber = e.target.value.replace(/[^0-9]/g, '');
    const truncatedPhoneNumber = phoneNumber.slice(0, 15); // Ensure max 15 digits
    onChange?.(`${selectedCountry.value}-${truncatedPhoneNumber}`);
  };

  useEffect(() => {
    // Update selected country based on value when value changes
    const countryCode = value.split('-')[0]; // Extract the country code part
    const country = countriesCode.find(
      country => country.value === countryCode,
    );
    if (country) {
      setSelectedCountry(country); // Set the country based on the code
    }
  }, [value]);

  return (
    <div className='grid grid-cols-2 gap-4'>
      <Select
        options={countriesCode}
        getOptionLabel={e => `(${e.value}) ${e.label}`}
        value={selectedCountry}
        classNamePrefix='react-select'
        onChange={handleCountryChange}
        menuPortalTarget={document.body}
        styles={{
          menuPortal: provided => ({
            ...provided,
            zIndex: 9999,
          }),
        }}
      />

      {/* @ts-expect-error - MaskedInput type compatibility issue with React 18/19 */}
      <MaskedInput
        mask={getPhoneMask()}
        value={value.replace(`${selectedCountry.value}-`, '')}
        onChange={handlePhoneChange}
        placeholder={placeholder}
        className='form-input'
        showMask={false}
        guide={false}
      />
    </div>
  );
};

export default PhoneNumberInput;
