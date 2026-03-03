import AxiosService from '@/services/axiosService';

export const useGenerateCSVRouting = () => {
  const generateCSV = () => {
    const url = `${AxiosService.AxiosServiceManufacturing.defaults.baseURL}routing/generateCsv/`;
    window.open(url, '_blank');
  };

  return { generateCSV };
};
