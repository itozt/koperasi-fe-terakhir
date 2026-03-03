import AxiosService from '@/services/axiosService';

export const useGenerateCSVCustomer = () => {
  const generateCSV = () => {
    const url = `${AxiosService.AxiosServiceSales.defaults.baseURL}customer/generateCsv/`;
    window.open(url, '_blank');
  };

  return { generateCSV };
};
