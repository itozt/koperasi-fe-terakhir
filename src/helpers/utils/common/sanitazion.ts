// export const formatCurrencyDisplay = (
//   value: number | string,
//   currencyCode: string,
// ): string => {
//   if (value === '' || isNaN(Number(value.toString().replace(/[^0-9.,]/g, ''))))
//     return '';
//   value = Number(value);

//   // Replace commas with dots for decimal parsing
//   const sanitizedValue = parseFloat(
//     value
//       .toString()
//       .replace(/[^0-9.,]/g, '') // Remove all non-numeric, non-dot, non-comma characters
//       .replace(/\./g, '') // Remove thousand separators (dots)
//       .replace(/,/g, '.'), // Replace comma with dot for decimals
//   );

//   if (isNaN(sanitizedValue)) return '';

//   return new Intl.NumberFormat('id-ID', {
//     style: 'currency',
//     currency: currencyCode,
//     minimumFractionDigits: 0,
//     maximumFractionDigits: 2,
//   }).format(sanitizedValue);
// };
export const formatCurrencyDisplay = (
  value: number | string,
  currencyCode: string,
): string => {
  if (
    value === '' ||
    isNaN(Number(value.toString().replace(/[^0-9.,]/g, '')))
  ) {
    return '';
  }
  let stringValue = value.toString();
  stringValue = stringValue.replace(/,/g, '.');

  const parsedValue = parseFloat(stringValue);

  // Handle case where currencyCode might be a string ID like '50'
  const validCurrencyCode =
    currencyCode === '50' ? 'IDR' : currencyCode || 'IDR';

  try {
    const formattedValue = new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: validCurrencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(parsedValue);
    return formattedValue;
  } catch {
    // Fallback to IDR if the provided code is invalid
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(parsedValue);
  }
};
export const processCurrencyInput = (inputValue: string): number => {
  // Menghapus semua karakter non-digit, kecuali koma dan titik
  let sanitizedValue = inputValue.replace(/[^0-9.,]/g, '');

  // Ganti koma menjadi titik untuk desimal
  sanitizedValue = sanitizedValue.replace(/,/g, '.');

  // Hapus titik (sebagai pemisah ribuan)
  sanitizedValue = sanitizedValue.replace(/\./g, '');

  // Parse ke angka
  const parsedValue = parseFloat(sanitizedValue);

  // Kembalikan nilai jika valid
  return isNaN(parsedValue) ? 0 : parsedValue;
};

// export const formatCurrencyDisplay = (
//   value: number,
//   currencyCode: string,
// ): string => {
//   if (isNaN(value)) return '';
//   const currency = new Intl.NumberFormat('id-ID', {
//     style: 'currency',
//     currency: currencyCode,
//   }).format(parseFloat(String(value)));

//   return `${currency}`;
// };

export const formatPercentageDisplay = (value: number | string): string => {
  if (value === '' || isNaN(Number(value))) return '';
  return `${value}%`;
};
export const formatNumberDisplay = (value: number | string): string => {
  if (value === '' || isNaN(Number(value))) return '';
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 6,
  }).format(Number(value));
};

export const formatQuantityDisplay = (value: number | string): string => {
  if (value === '' || isNaN(Number(value))) return '';
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 6,
  }).format(Number(value));
};

export const formatQuantityWithUnitDispay = (
  value: number | string,
  unit: string,
): string => {
  if (value === '' || isNaN(Number(value))) return '';
  return `${new Intl.NumberFormat('id-ID').format(
    Number(value),
  )} ${unit.toLowerCase()}`;
};
