/**
 * Generates a preview string for a transaction numbering format
 */
export function generateNumberingPreview(
  details:
    | Array<{
        sequence: number;
        component_type: string;
        static_value?: string | null;
      }>
    | undefined
    | null,
  counterDigit: number,
  sampleDate: Date = new Date(),
): string {
  if (!details || details.length === 0) return '-';

  const year = sampleDate.getFullYear().toString();
  const month = (sampleDate.getMonth() + 1).toString().padStart(2, '0');
  const day = sampleDate.getDate().toString().padStart(2, '0');

  // Simple Roman Numeral Generic Converter
  const toRoman = (num: number): string => {
    const map: { [key: number]: string } = {
      1: 'I',
      2: 'II',
      3: 'III',
      4: 'IV',
      5: 'V',
      6: 'VI',
      7: 'VII',
      8: 'VIII',
      9: 'IX',
      10: 'X',
      11: 'XI',
      12: 'XII',
    };
    return map[num] || num.toString();
  };
  const romanMonth = toRoman(sampleDate.getMonth() + 1);

  // Sample Counter
  const counter = '0'.repeat(Math.max(0, counterDigit - 1)) + '1';

  return [...details]
    .sort((a, b) => a.sequence - b.sequence)
    .map(comp => {
      switch (comp.component_type) {
        case 'STATIC_TEXT':
          return comp.static_value || '';
        case 'YEAR':
          return year;
        case 'MONTH':
          return month;
        case 'DAY':
          return day;
        case 'ROMAN_MONTH':
          return romanMonth;
        case 'COUNTER':
          return counter;
        default:
          return '';
      }
    })
    .join('');
}
