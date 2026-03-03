import AxiosService from '@/services/axiosService';

export const useGenerateCSVWorkCenter = () => {
  const generateCSV = () => {
    const url = `${AxiosService.AxiosServiceManufacturing.defaults.baseURL}workCenter/generateCsv/`;
    window.open(url, '_blank');
  };

  return { generateCSV };
};
