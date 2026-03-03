'use client';

import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type EventType =
  | 'perhitungan'
  | 'distribusi'
  | 'konfigurasi'
  | 'pembayaran'
  | 'audit';

interface TimelineEvent {
  id: string;
  date: string;
  type: EventType;
  description: string;
  user: string;
  year: number;
}

const eventColors: Record<EventType, string> = {
  perhitungan: 'bg-blue-500',
  distribusi: 'bg-green-500',
  konfigurasi: 'bg-orange-500',
  pembayaran: 'bg-purple-500',
  audit: 'bg-gray-500',
};

const eventBorderColors: Record<EventType, string> = {
  perhitungan: 'border-blue-500',
  distribusi: 'border-green-500',
  konfigurasi: 'border-orange-500',
  pembayaran: 'border-purple-500',
  audit: 'border-gray-500',
};

const eventLabels: Record<EventType, string> = {
  perhitungan: 'Perhitungan',
  distribusi: 'Distribusi',
  konfigurasi: 'Konfigurasi',
  pembayaran: 'Pembayaran',
  audit: 'Audit',
};

const eventBadgeVariants: Record<
  EventType,
  'info' | 'success' | 'warning' | 'default' | 'secondary'
> = {
  perhitungan: 'info',
  distribusi: 'success',
  konfigurasi: 'warning',
  pembayaran: 'default',
  audit: 'secondary',
};

const timelineData: TimelineEvent[] = [
  // 2024
  {
    id: 'TL-001',
    date: '2024-01-15',
    type: 'konfigurasi',
    description: 'Penetapan konfigurasi alokasi SHU tahun buku 2024 dalam RAT',
    user: 'Admin Utama',
    year: 2024,
  },
  {
    id: 'TL-002',
    date: '2024-06-20',
    type: 'konfigurasi',
    description: 'Penyesuaian persentase Dana Cadangan dari 20% menjadi 25%',
    user: 'Admin Utama',
    year: 2024,
  },
  {
    id: 'TL-003',
    date: '2024-12-15',
    type: 'audit',
    description: 'Audit internal laporan keuangan semester II 2024',
    user: 'Ketua Pengawas',
    year: 2024,
  },
  {
    id: 'TL-004',
    date: '2024-12-28',
    type: 'perhitungan',
    description: 'Perhitungan SHU tahun buku 2024 dilakukan',
    user: 'Admin Utama',
    year: 2024,
  },
  {
    id: 'TL-005',
    date: '2024-12-29',
    type: 'perhitungan',
    description: 'Perhitungan SHU 2024 dikunci oleh Ketua Pengurus',
    user: 'Ketua Pengurus',
    year: 2024,
  },
  {
    id: 'TL-006',
    date: '2024-12-30',
    type: 'distribusi',
    description: 'Distribusi SHU untuk 150 anggota diproses',
    user: 'Admin Utama',
    year: 2024,
  },
  {
    id: 'TL-007',
    date: '2024-12-30',
    type: 'pembayaran',
    description: 'Pembayaran SHU batch pertama (75 anggota)',
    user: 'Bendahara',
    year: 2024,
  },
  {
    id: 'TL-008',
    date: '2024-12-31',
    type: 'pembayaran',
    description: 'Pembayaran SHU batch kedua (75 anggota)',
    user: 'Bendahara',
    year: 2024,
  },
  {
    id: 'TL-009',
    date: '2024-12-31',
    type: 'audit',
    description: 'Finalisasi proses SHU tahun buku 2024',
    user: 'Ketua Pengurus',
    year: 2024,
  },

  // 2023
  {
    id: 'TL-010',
    date: '2023-01-10',
    type: 'konfigurasi',
    description: 'Penetapan konfigurasi alokasi SHU tahun buku 2023',
    user: 'Admin Utama',
    year: 2023,
  },
  {
    id: 'TL-011',
    date: '2023-12-20',
    type: 'perhitungan',
    description: 'Perhitungan SHU tahun buku 2023 dilakukan',
    user: 'Admin Utama',
    year: 2023,
  },
  {
    id: 'TL-012',
    date: '2023-12-22',
    type: 'perhitungan',
    description: 'Perhitungan SHU 2023 dikunci oleh Ketua Pengurus',
    user: 'Ketua Pengurus',
    year: 2023,
  },
  {
    id: 'TL-013',
    date: '2023-12-27',
    type: 'distribusi',
    description: 'Distribusi SHU untuk 142 anggota diproses',
    user: 'Admin Utama',
    year: 2023,
  },
  {
    id: 'TL-014',
    date: '2023-12-28',
    type: 'pembayaran',
    description: 'Pembayaran massal SHU 2023 dilakukan',
    user: 'Bendahara',
    year: 2023,
  },
  {
    id: 'TL-015',
    date: '2023-12-30',
    type: 'audit',
    description: 'Finalisasi proses SHU tahun buku 2023',
    user: 'Ketua Pengurus',
    year: 2023,
  },

  // 2022
  {
    id: 'TL-016',
    date: '2022-01-12',
    type: 'konfigurasi',
    description: 'Penetapan konfigurasi alokasi SHU tahun buku 2022',
    user: 'Admin Utama',
    year: 2022,
  },
  {
    id: 'TL-017',
    date: '2022-12-18',
    type: 'perhitungan',
    description: 'Perhitungan SHU tahun buku 2022 dilakukan',
    user: 'Admin Utama',
    year: 2022,
  },
  {
    id: 'TL-018',
    date: '2022-12-20',
    type: 'perhitungan',
    description: 'Perhitungan SHU 2022 dikunci',
    user: 'Ketua Pengurus',
    year: 2022,
  },
  {
    id: 'TL-019',
    date: '2022-12-23',
    type: 'distribusi',
    description: 'Distribusi SHU untuk 130 anggota diproses',
    user: 'Admin Utama',
    year: 2022,
  },
  {
    id: 'TL-020',
    date: '2022-12-26',
    type: 'pembayaran',
    description: 'Pembayaran massal SHU 2022 dilakukan',
    user: 'Bendahara',
    year: 2022,
  },
  {
    id: 'TL-021',
    date: '2022-12-28',
    type: 'audit',
    description: 'Finalisasi proses SHU tahun buku 2022',
    user: 'Ketua Pengurus',
    year: 2022,
  },
];

export default function SHUTimeline() {
  // Group events by year
  const years = Array.from(new Set(timelineData.map(e => e.year))).sort(
    (a, b) => b - a,
  );

  const groupedByYear = years.reduce<Record<number, TimelineEvent[]>>(
    (acc, year) => {
      acc[year] = timelineData
        .filter(e => e.year === year)
        .sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
        );
      return acc;
    },
    {},
  );

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-2xl font-bold text-stone-900 dark:text-stone-100'>
          Timeline SHU
        </h1>
        <p className='text-sm text-stone-500 dark:text-stone-400'>
          Kronologi peristiwa terkait SHU dari tahun ke tahun
        </p>
      </div>

      {/* Legend */}
      <Card>
        <CardContent className='pt-6'>
          <div className='flex flex-wrap gap-4'>
            {(Object.keys(eventLabels) as EventType[]).map(type => (
              <div key={type} className='flex items-center gap-2 text-sm'>
                <span
                  className={cn('w-3 h-3 rounded-full', eventColors[type])}
                />
                <span className='text-stone-600 dark:text-stone-400'>
                  {eventLabels[type]}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Timeline by Year */}
      {years.map(year => (
        <Card key={year}>
          <CardHeader>
            <CardTitle className='flex items-center gap-3'>
              <span className='flex items-center justify-center w-16 h-8 rounded-md bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300 text-sm font-bold'>
                {year}
              </span>
              <span className='text-base'>Tahun Buku {year}</span>
              <Badge variant='secondary' className='ml-auto'>
                {groupedByYear[year].length} peristiwa
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='relative'>
              {/* Vertical line */}
              <div className='absolute left-[11px] top-0 bottom-0 w-0.5 bg-stone-200 dark:bg-stone-700' />

              <div className='space-y-0'>
                {groupedByYear[year].map((event, idx) => {
                  const isLast = idx === groupedByYear[year].length - 1;
                  return (
                    <div key={event.id} className='relative flex gap-4'>
                      {/* Dot */}
                      <div className='relative z-10 flex flex-col items-center'>
                        <div
                          className={cn(
                            'w-6 h-6 rounded-full flex items-center justify-center ring-4 ring-white dark:ring-stone-950 shrink-0',
                            eventColors[event.type],
                          )}
                        >
                          <div className='w-2 h-2 rounded-full bg-white' />
                        </div>
                      </div>

                      {/* Content */}
                      <div
                        className={cn(
                          'flex-1 border-l-2 pl-4 pb-8',
                          eventBorderColors[event.type],
                          isLast && 'pb-2',
                        )}
                      >
                        <div className='flex items-start justify-between gap-2'>
                          <div className='space-y-1.5'>
                            <div className='flex items-center gap-2 flex-wrap'>
                              <Badge
                                variant={eventBadgeVariants[event.type]}
                                className='text-[10px]'
                              >
                                {eventLabels[event.type]}
                              </Badge>
                              <span className='text-xs font-mono text-stone-400 dark:text-stone-500'>
                                {formatDate(event.date)}
                              </span>
                            </div>
                            <p className='text-sm text-stone-800 dark:text-stone-200'>
                              {event.description}
                            </p>
                            <p className='text-xs text-stone-500 dark:text-stone-400'>
                              oleh {event.user}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
