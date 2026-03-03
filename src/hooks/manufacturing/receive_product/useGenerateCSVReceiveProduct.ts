import AxiosService from '@/services/axiosService';

export const useGenerateCSVReceiveProduct = () => {
  const generateCSV = () => {
    const url = `${AxiosService.AxiosServiceManufacturing.defaults.baseURL}receiveProduct/generateCsv/`;
    window.open(url, '_blank');
  };

  return { generateCSV };
};
