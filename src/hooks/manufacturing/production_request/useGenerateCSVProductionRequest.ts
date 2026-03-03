import AxiosService from '@/services/axiosService';

export const useGenerateCSVProductionRequest = () => {
  const generateCSV = () => {
    const url = `${AxiosService.AxiosServiceManufacturing.defaults.baseURL}productionRequest/generateCsv/`;
    window.open(url, '_blank');
  };

  return { generateCSV };
};
