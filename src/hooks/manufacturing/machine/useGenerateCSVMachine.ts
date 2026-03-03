import AxiosService from '@/services/axiosService';

export const useGenerateCSVMachine = () => {
  const generateCSV = () => {
    const url = `${AxiosService.AxiosServiceManufacturing.defaults.baseURL}machine/generateCsv/`;
    window.open(url, '_blank');
  };

  return { generateCSV };
};
