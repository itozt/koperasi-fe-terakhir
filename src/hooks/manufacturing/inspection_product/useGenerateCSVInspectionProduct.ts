import AxiosService from '@/services/axiosService';

export const useGenerateCSVInspectionProduct = () => {
  const generateCSV = () => {
    const url = `${AxiosService.AxiosServiceManufacturing.defaults.baseURL}inspectionProduct/generateCsv/`;
    window.open(url, '_blank');
  };

  return { generateCSV };
};
