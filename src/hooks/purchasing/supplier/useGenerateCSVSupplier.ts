import AxiosService from '@/services/axiosService';

export const useGenerateCSVSupplier = () => {
  const generateCSV = () => {
    const url = `${AxiosService.AxiosServicePurchasing.defaults.baseURL}supplier/generateCsv/`;
    window.open(url, '_blank');
  };

  return { generateCSV };
};
