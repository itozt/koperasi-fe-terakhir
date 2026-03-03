'use client';

import dynamic from 'next/dynamic';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

const formatRupiah = (amount: number): string => {
  return 'Rp ' + amount.toLocaleString('id-ID');
};

const years = ['2020', '2021', '2022', '2023', '2024'];
const brutoData = [
  120_000_000, 135_000_000, 148_000_000, 160_000_000, 175_000_000,
];
const netoData = [
  95_000_000, 108_000_000, 118_000_000, 132_000_000, 157_500_000,
];

const chartOptions: ApexCharts.ApexOptions = {
  chart: {
    type: 'bar',
    toolbar: { show: false },
    fontFamily: 'inherit',
  },
  plotOptions: {
    bar: {
      columnWidth: '45%',
      borderRadius: 4,
    },
  },
  colors: ['#f97316', '#3b82f6'],
  stroke: {
    width: [0, 3],
    curve: 'smooth',
  },
  xaxis: {
    categories: years,
    labels: {
      style: {
        colors: '#64748b',
        fontSize: '12px',
      },
    },
  },
  yaxis: {
    labels: {
      style: {
        colors: '#64748b',
        fontSize: '12px',
      },
      formatter: (value: number) => {
        if (value >= 1_000_000) {
          return `${(value / 1_000_000).toFixed(0)} Jt`;
        }
        return value.toString();
      },
    },
  },
  tooltip: {
    y: {
      formatter: (value: number) => formatRupiah(value),
    },
  },
  legend: {
    position: 'top',
    horizontalAlign: 'right',
    fontSize: '13px',
    labels: {
      colors: '#64748b',
    },
    markers: {
      size: 8,
      shape: 'circle' as const,
    },
  },
  dataLabels: {
    enabled: false,
  },
  grid: {
    borderColor: '#e2e8f0',
    strokeDashArray: 4,
  },
  fill: {
    opacity: [1, 1],
  },
};

const chartSeries: ApexAxisChartSeries = [
  {
    name: 'SHU Bruto',
    type: 'bar',
    data: brutoData,
  },
  {
    name: 'SHU Neto',
    type: 'line',
    data: netoData,
  },
];

export default function SHUTrendChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-lg'>Tren SHU 5 Tahun Terakhir</CardTitle>
      </CardHeader>
      <CardContent>
        <div className='min-h-[350px]'>
          <Chart
            options={chartOptions}
            series={chartSeries}
            type='line'
            height={350}
            width='100%'
          />
        </div>
      </CardContent>
    </Card>
  );
}
