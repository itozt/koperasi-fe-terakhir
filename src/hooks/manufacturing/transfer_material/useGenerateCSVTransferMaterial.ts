import AxiosService from '@/services/axiosService';

export const useGenerateCSVTransferMaterial = () => {
  const generateCSV = () => {
    const url = `${AxiosService.AxiosServiceManufacturing.defaults.baseURL}transferMaterial/generateCsv/`;
    window.open(url, '_blank');
  };

  return { generateCSV };
};
