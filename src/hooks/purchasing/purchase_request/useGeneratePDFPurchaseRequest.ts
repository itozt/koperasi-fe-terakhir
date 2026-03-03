import AxiosService from '@/services/axiosService';

export const useGeneratePDFPurchaseRequest = () => {
  const generatePDF = (pkid: number) => {
    const url = `${AxiosService.AxiosServicePurchasing.defaults.baseURL}purchaseRequest/generatePdf/${pkid}`;
    window.open(url, '_blank');
  };

  return { generatePDF };
};
