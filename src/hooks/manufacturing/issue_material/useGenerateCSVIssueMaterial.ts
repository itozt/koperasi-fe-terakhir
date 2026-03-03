import AxiosService from '@/services/axiosService';

export const useGenerateCSVIssueMaterial = () => {
  const generateCSV = () => {
    const url = `${AxiosService.AxiosServiceManufacturing.defaults.baseURL}issueMaterial/generateCsv/`;
    window.open(url, '_blank');
  };

  return { generateCSV };
};
