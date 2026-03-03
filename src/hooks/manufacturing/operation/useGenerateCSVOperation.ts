import AxiosService from '@/services/axiosService';

export const useGenerateCSVOperation = () => {
  const generateCSV = () => {
    const url = `${AxiosService.AxiosServiceManufacturing.defaults.baseURL}operation/generateCsv/`;
    window.open(url, '_blank');
  };

  return { generateCSV };
};
