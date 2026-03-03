import AxiosService from '@/services/axiosService';

export const useGenerateCSVPurchaseRequest = () => {
  const generateCSV = () => {
    const url = `${AxiosService.AxiosServicePurchasing.defaults.baseURL}purchaseRequest/generateCsv/`;
    window.open(url, '_blank');
  };

  return { generateCSV };
};
