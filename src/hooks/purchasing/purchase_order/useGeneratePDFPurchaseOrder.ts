import AxiosService from '@/services/axiosService';

export const useGeneratePDFPurchaseOrder = () => {
  const generatePDF = (pkid: number) => {
    const url = `${AxiosService.AxiosServicePurchasing.defaults.baseURL}purchaseOrder/generatePdf/${pkid}`;
    window.open(url, '_blank');
  };

  return { generatePDF };
};
