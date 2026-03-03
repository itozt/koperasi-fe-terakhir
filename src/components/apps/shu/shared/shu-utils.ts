export const formatRupiah = (amount: number): string => {
  return 'Rp ' + amount.toLocaleString('id-ID');
};

export const calculateJMA = (
  simpananAnggota: number,
  totalSimpananSemua: number,
  alokasiJasaModal: number,
  shuNeto: number,
): number => {
  if (totalSimpananSemua === 0) return 0;
  return (simpananAnggota / totalSimpananSemua) * alokasiJasaModal * shuNeto;
};

export const calculateJUA = (
  pinjamanAnggota: number,
  totalPinjamanSemua: number,
  alokasiJasaUsaha: number,
  shuNeto: number,
): number => {
  if (totalPinjamanSemua === 0) return 0;
  return (pinjamanAnggota / totalPinjamanSemua) * alokasiJasaUsaha * shuNeto;
};

export const calculateSHUAnggota = (jma: number, jua: number): number => {
  return jma + jua;
};

export const formatPercentage = (value: number): string => {
  return (
    value.toLocaleString('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + '%'
  );
};

export const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    draft: 'text-stone-500',
    dihitung: 'text-blue-500',
    disetujui: 'text-yellow-500',
    didistribusikan: 'text-green-500',
    belum_dibayar: 'text-red-500',
    sudah_dibayar: 'text-green-500',
    sebagian: 'text-yellow-500',
  };
  return colors[status] || 'text-stone-500';
};
