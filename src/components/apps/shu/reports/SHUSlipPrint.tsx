'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

interface SHUSlipPrintProps {
  memberName: string;
  memberId: string;
  jma: number;
  jua: number;
  totalShu: number;
  year: string;
}

export function SHUSlipPrint({
  memberName,
  memberId,
  jma,
  jua,
  totalShu,
  year,
}: SHUSlipPrintProps) {
  return (
    <Card className='print:shadow-none print:border-none'>
      <CardContent className='p-8 print:p-0'>
        {/* Print-friendly A4 layout */}
        <div className='max-w-[210mm] mx-auto bg-white dark:bg-stone-950 print:bg-white'>
          {/* Koperasi Header */}
          <div className='text-center border-b-2 border-stone-800 dark:border-stone-200 pb-4 mb-6 print:border-black'>
            <h1 className='text-lg font-bold text-stone-900 dark:text-stone-100 print:text-black uppercase tracking-wide'>
              Koperasi Simpan Pinjam Sejahtera Bersama
            </h1>
            <p className='text-xs text-stone-600 dark:text-stone-400 print:text-gray-600 mt-1'>
              Badan Hukum No. 518/BH/PAD/62.71/XII/2015
            </p>
            <p className='text-xs text-stone-600 dark:text-stone-400 print:text-gray-600'>
              Jl. Merdeka No. 123, Kota Sejahtera, Jawa Timur 60000
            </p>
            <p className='text-xs text-stone-600 dark:text-stone-400 print:text-gray-600'>
              Telp: (031) 1234567 | Email: info@ksp-sejahtera.co.id
            </p>
          </div>

          {/* Slip Title */}
          <div className='text-center mb-8'>
            <h2 className='text-base font-bold text-stone-900 dark:text-stone-100 print:text-black uppercase'>
              Slip Sisa Hasil Usaha
            </h2>
            <p className='text-sm font-semibold text-stone-700 dark:text-stone-300 print:text-gray-700'>
              Tahun Buku {year}
            </p>
          </div>

          {/* Member Information */}
          <div className='mb-8 space-y-2'>
            <div className='grid grid-cols-[140px_16px_1fr] text-sm'>
              <span className='text-stone-600 dark:text-stone-400 print:text-gray-600'>
                No. Anggota
              </span>
              <span>:</span>
              <span className='font-semibold text-stone-900 dark:text-stone-100 print:text-black font-mono'>
                {memberId}
              </span>
            </div>
            <div className='grid grid-cols-[140px_16px_1fr] text-sm'>
              <span className='text-stone-600 dark:text-stone-400 print:text-gray-600'>
                Nama Anggota
              </span>
              <span>:</span>
              <span className='font-semibold text-stone-900 dark:text-stone-100 print:text-black'>
                {memberName}
              </span>
            </div>
          </div>

          {/* Rincian SHU */}
          <div className='mb-8'>
            <h3 className='text-sm font-semibold text-stone-800 dark:text-stone-200 print:text-black mb-3 uppercase'>
              Rincian Sisa Hasil Usaha
            </h3>
            <div className='border border-stone-300 dark:border-stone-600 print:border-gray-400 rounded-lg overflow-hidden'>
              <table className='w-full text-sm'>
                <thead>
                  <tr className='bg-stone-100 dark:bg-stone-800 print:bg-gray-100'>
                    <th className='text-left px-4 py-2.5 font-semibold text-stone-700 dark:text-stone-300 print:text-gray-700'>
                      Uraian
                    </th>
                    <th className='text-right px-4 py-2.5 font-semibold text-stone-700 dark:text-stone-300 print:text-gray-700'>
                      Jumlah
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className='border-t border-stone-200 dark:border-stone-700 print:border-gray-300'>
                    <td className='px-4 py-3 text-stone-700 dark:text-stone-300 print:text-gray-700'>
                      Jasa Modal Anggota (JMA)
                    </td>
                    <td className='px-4 py-3 text-right font-mono text-stone-900 dark:text-stone-100 print:text-black'>
                      {formatRupiah(jma)}
                    </td>
                  </tr>
                  <tr className='border-t border-stone-200 dark:border-stone-700 print:border-gray-300'>
                    <td className='px-4 py-3 text-stone-700 dark:text-stone-300 print:text-gray-700'>
                      Jasa Usaha Anggota (JUA)
                    </td>
                    <td className='px-4 py-3 text-right font-mono text-stone-900 dark:text-stone-100 print:text-black'>
                      {formatRupiah(jua)}
                    </td>
                  </tr>
                  <tr className='border-t-2 border-stone-400 dark:border-stone-500 print:border-gray-500 bg-orange-50 dark:bg-orange-950 print:bg-gray-50'>
                    <td className='px-4 py-3 font-bold text-stone-900 dark:text-stone-100 print:text-black'>
                      Total SHU Diterima
                    </td>
                    <td className='px-4 py-3 text-right font-mono font-bold text-orange-700 dark:text-orange-400 print:text-black'>
                      {formatRupiah(totalShu)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Terbilang */}
          <div className='mb-10 px-4 py-3 bg-stone-50 dark:bg-stone-900 print:bg-gray-50 border border-stone-200 dark:border-stone-700 print:border-gray-300 rounded-lg'>
            <p className='text-xs text-stone-600 dark:text-stone-400 print:text-gray-600 mb-0.5'>
              Terbilang:
            </p>
            <p className='text-sm font-semibold text-stone-800 dark:text-stone-200 print:text-black italic'>
              {numberToWords(totalShu)} rupiah
            </p>
          </div>

          {/* Footer - Tanggal dan Tanda Tangan */}
          <div className='grid grid-cols-2 gap-8 mt-12'>
            <div className='text-center'>
              <p className='text-sm text-stone-600 dark:text-stone-400 print:text-gray-600'>
                Anggota,
              </p>
              <div className='mt-16 border-b border-stone-400 dark:border-stone-600 print:border-gray-400 mx-8' />
              <p className='text-sm font-semibold mt-1 text-stone-900 dark:text-stone-100 print:text-black'>
                {memberName}
              </p>
            </div>
            <div className='text-center'>
              <p className='text-sm text-stone-600 dark:text-stone-400 print:text-gray-600'>
                Kota Sejahtera, 31 Desember {year}
              </p>
              <p className='text-sm text-stone-600 dark:text-stone-400 print:text-gray-600'>
                Ketua Pengurus,
              </p>
              <div className='mt-12 border-b border-stone-400 dark:border-stone-600 print:border-gray-400 mx-8' />
              <p className='text-sm font-semibold mt-1 text-stone-900 dark:text-stone-100 print:text-black'>
                H. Suryadi, S.E., M.M.
              </p>
            </div>
          </div>

          {/* Print Note */}
          <div className='mt-8 pt-4 border-t border-dashed border-stone-300 dark:border-stone-600 print:border-gray-400'>
            <p className='text-[10px] text-stone-400 dark:text-stone-500 print:text-gray-400 text-center'>
              Dokumen ini dicetak secara otomatis oleh sistem Koperasi Simpan
              Pinjam Sejahtera Bersama dan sah tanpa tanda tangan basah.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Simple Indonesian number-to-words converter
 */
function numberToWords(num: number): string {
  if (num === 0) return 'nol';

  const satuan = [
    '',
    'satu',
    'dua',
    'tiga',
    'empat',
    'lima',
    'enam',
    'tujuh',
    'delapan',
    'sembilan',
    'sepuluh',
    'sebelas',
  ];

  function convert(n: number): string {
    if (n < 12) return satuan[n];
    if (n < 20) return satuan[n - 10] + ' belas';
    if (n < 100)
      return (
        satuan[Math.floor(n / 10)] +
        ' puluh' +
        (n % 10 > 0 ? ' ' + satuan[n % 10] : '')
      );
    if (n < 200) return 'seratus' + (n - 100 > 0 ? ' ' + convert(n - 100) : '');
    if (n < 1000)
      return (
        satuan[Math.floor(n / 100)] +
        ' ratus' +
        (n % 100 > 0 ? ' ' + convert(n % 100) : '')
      );
    if (n < 2000)
      return 'seribu' + (n - 1000 > 0 ? ' ' + convert(n - 1000) : '');
    if (n < 1000000)
      return (
        convert(Math.floor(n / 1000)) +
        ' ribu' +
        (n % 1000 > 0 ? ' ' + convert(n % 1000) : '')
      );
    if (n < 1000000000)
      return (
        convert(Math.floor(n / 1000000)) +
        ' juta' +
        (n % 1000000 > 0 ? ' ' + convert(n % 1000000) : '')
      );
    return (
      convert(Math.floor(n / 1000000000)) +
      ' miliar' +
      (n % 1000000000 > 0 ? ' ' + convert(n % 1000000000) : '')
    );
  }

  return convert(num);
}
