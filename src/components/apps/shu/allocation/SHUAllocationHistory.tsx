'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface HistoryEntry {
  id: number;
  date: string;
  user: string;
  description: string;
}

const historyData: HistoryEntry[] = [
  {
    id: 1,
    date: '2024-03-15',
    user: 'Admin Koperasi',
    description: 'Mengubah alokasi Dana Cadangan dari 20% menjadi 25%',
  },
  {
    id: 2,
    date: '2024-03-15',
    user: 'Admin Koperasi',
    description: 'Mengubah alokasi Jasa Modal dari 25% menjadi 20%',
  },
  {
    id: 3,
    date: '2023-04-10',
    user: 'Bendahara',
    description: 'Menyimpan konfigurasi alokasi tahun buku 2023',
  },
  {
    id: 4,
    date: '2022-03-20',
    user: 'Admin Koperasi',
    description: 'Mengubah alokasi Dana Sosial dari 3% menjadi 5%',
  },
  {
    id: 5,
    date: '2021-04-05',
    user: 'Bendahara',
    description: 'Konfigurasi alokasi awal tahun buku 2021',
  },
];

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

const SHUAllocationHistory = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-lg'>Riwayat Perubahan Konfigurasi</CardTitle>
      </CardHeader>
      <CardContent>
        <div className='relative'>
          {/* Vertical timeline line */}
          <div className='absolute left-[7px] top-2 bottom-2 w-0.5 bg-stone-200 dark:bg-stone-700' />

          <div className='space-y-6'>
            {historyData.map(entry => (
              <div key={entry.id} className='relative pl-8'>
                {/* Timeline dot */}
                <div className='absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full border-2 border-orange-500 bg-white dark:bg-stone-900' />

                <div className='space-y-1'>
                  <div className='flex items-center gap-2'>
                    <span className='text-sm font-semibold text-stone-900 dark:text-stone-100'>
                      {formatDate(entry.date)}
                    </span>
                    <span className='rounded-full bg-stone-100 px-2 py-0.5 text-xs text-stone-600 dark:bg-stone-800 dark:text-stone-400'>
                      {entry.user}
                    </span>
                  </div>
                  <p className='text-sm text-stone-600 dark:text-stone-400'>
                    {entry.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SHUAllocationHistory;
