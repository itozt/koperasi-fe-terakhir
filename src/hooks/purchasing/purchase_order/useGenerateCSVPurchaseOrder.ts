import AxiosService from '@/services/axiosService';

export const useGenerateCSVPurchaseOrder = () => {
  const generateCSV = () => {
    const url = `${AxiosService.AxiosServicePurchasing.defaults.baseURL}purchaseOrder/generateCsv/`;
    window.open(url, '_blank');
  };

  return { generateCSV };
};
