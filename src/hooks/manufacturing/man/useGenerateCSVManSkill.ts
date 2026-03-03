import AxiosService from '@/services/axiosService';

export const useGenerateCSVManSkill = () => {
  const generateCSV = () => {
    const url = `${AxiosService.AxiosServiceManufacturing.defaults.baseURL}manSkill/generateCsv/`;
    window.open(url, '_blank');
  };

  return { generateCSV };
};
