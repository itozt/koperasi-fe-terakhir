'use client';
import { ApexOptions } from 'apexcharts';
import {
  ArrowLeft,
  Banknote,
  ChevronDown,
  ChevronRight,
  CreditCard,
  DollarSign,
  Inbox,
  Monitor,
  MoreHorizontal,
  Plus,
  ShoppingCart,
  Tag,
  User,
  Zap,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import PerfectScrollbar from 'react-perfect-scrollbar';
import { useSelector } from 'react-redux';

import Dropdown from '@/components/dropdown';

import { IRootState } from '@/store';

interface ChartOptions {
  series: ApexAxisChartSeries | ApexNonAxisChartSeries;
  options: ApexOptions;
}

interface SalesByCategoryChartOptions {
  series: number[];
  options: ApexOptions;
}

interface TotalOrders {
  series: {
    name: string;
    data: number[];
  }[];
  options: ApexOptions;
}

interface DailySales {
  series: {
    name: string;
    data: number[];
  }[];
  options: ApexOptions;
}

interface ApexChartContext {
  globals: {
    seriesTotals: number[];
  };
}

const ComponentsDashboardSales = () => {
  const isDark = useSelector(
    (state: IRootState) =>
      state.themeConfig.theme === 'dark' || state.themeConfig.isDarkMode,
  );
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, [setIsMounted]);

  const revenueChart = (isDark: boolean): ChartOptions => ({
    series: [
      {
        name: 'Income',
        data: [
          16800, 16800, 15500, 17800, 15500, 17000, 19000, 16000, 15000, 17000,
          14000, 17000,
        ],
      },
      {
        name: 'Expenses',
        data: [
          16500, 17500, 16200, 17300, 16000, 19500, 16000, 17000, 16000, 19000,
          18000, 19000,
        ],
      },
    ],
    options: {
      chart: {
        height: 325,
        type: 'area',
        fontFamily: 'Nunito, sans-serif',
        zoom: {
          enabled: false,
        },
        toolbar: {
          show: false,
        },
      },

      dataLabels: {
        enabled: false,
      },
      stroke: {
        show: true,
        curve: 'smooth',
        width: 2,
        lineCap: 'square',
      },
      // dropShadow: {
      //   enabled: true,
      //   opacity: 0.2,
      //   blur: 10,
      //   left: -7,
      //   top: 22,
      // },
      colors: isDark ? ['#2196F3', '#E7515A'] : ['#1B55E2', '#E7515A'],
      markers: {
        discrete: [
          {
            seriesIndex: 0,
            dataPointIndex: 6,
            fillColor: '#1B55E2',
            strokeColor: 'transparent',
            size: 7,
          },
          {
            seriesIndex: 1,
            dataPointIndex: 5,
            fillColor: '#E7515A',
            strokeColor: 'transparent',
            size: 7,
          },
        ],
      },
      labels: [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
      ],
      xaxis: {
        axisBorder: {
          show: false,
        },
        axisTicks: {
          show: false,
        },
        crosshairs: {
          show: true,
        },
        labels: {
          offsetX: isRtl ? 2 : 0,
          offsetY: 5,
          style: {
            fontSize: '12px',
            cssClass: 'apexcharts-xaxis-title',
          },
        },
      },
      yaxis: {
        tickAmount: 7,
        labels: {
          formatter: (value: number) => {
            return value / 1000 + 'K';
          },
          offsetX: isRtl ? -30 : -10,
          offsetY: 0,
          style: {
            fontSize: '12px',
            cssClass: 'apexcharts-yaxis-title',
          },
        },
        opposite: isRtl ? true : false,
      },
      grid: {
        borderColor: isDark ? '#191E3A' : '#E0E6ED',
        strokeDashArray: 5,
        xaxis: {
          lines: {
            show: false,
          },
        },
        yaxis: {
          lines: {
            show: true,
          },
        },
        padding: {
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
        },
      },
      legend: {
        position: 'top',
        horizontalAlign: 'right',
        fontSize: '16px',
        markers: {
          size: 10,
          offsetX: -2,
        },
        itemMargin: {
          horizontal: 10,
          vertical: 5,
        },
      },
      tooltip: {
        marker: {
          show: true,
        },
        x: {
          show: false,
        },
      },
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 1,
          inverseColors: !1,
          opacityFrom: isDark ? 0.19 : 0.28,
          opacityTo: 0.05,
          stops: isDark ? [100, 100] : [45, 100],
        },
      },
    },
  });
  const dailySales = (): DailySales => ({
    series: [
      {
        name: 'Sales',
        data: [44, 55, 41, 67, 22, 43, 21],
      },
      {
        name: 'Last Week',
        data: [13, 23, 20, 8, 13, 27, 33],
      },
    ],
    options: {
      chart: {
        height: 160,
        type: 'bar',
        fontFamily: 'Nunito, sans-serif',
        toolbar: {
          show: false,
        },
        stacked: true,
        stackType: '100%',
      },
      dataLabels: {
        enabled: false,
      },
      stroke: {
        show: true,
        width: 1,
      },
      colors: ['#e2a03f', '#e0e6ed'],
      responsive: [
        {
          breakpoint: 480,
          options: {
            legend: {
              position: 'bottom',
              offsetX: -10,
              offsetY: 0,
            },
          },
        },
      ],
      xaxis: {
        labels: {
          show: false,
        },
        categories: ['Sun', 'Mon', 'Tue', 'Wed', 'Thur', 'Fri', 'Sat'],
      },
      yaxis: {
        show: false,
      },
      fill: {
        opacity: 1,
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '25%',
        },
      },
      legend: {
        show: false,
      },
      grid: {
        show: false,
        xaxis: {
          lines: {
            show: false,
          },
        },
        padding: {
          top: 10,
          right: -20,
          bottom: -20,
          left: -20,
        },
      },
    },
  });
  const salesByCategory = (isDark: boolean): SalesByCategoryChartOptions => ({
    series: [985, 737, 270],
    options: {
      chart: {
        type: 'donut',
        height: 460,
        fontFamily: 'Nunito, sans-serif',
      },
      dataLabels: {
        enabled: false,
      },
      stroke: {
        show: true,
        width: 25,
        colors: isDark ? ['#0e1726'] : ['#fff'],
      },
      colors: isDark
        ? ['#5c1ac3', '#e2a03f', '#e7515a', '#e2a03f']
        : ['#e2a03f', '#5c1ac3', '#e7515a'],
      legend: {
        position: 'bottom',
        horizontalAlign: 'center',
        fontSize: '14px',
        markers: {
          size: 10,
          offsetX: -2,
        },
        height: 50,
        offsetY: 20,
      },
      plotOptions: {
        pie: {
          donut: {
            size: '65%',
            background: 'transparent',
            labels: {
              show: true,
              name: {
                show: true,
                fontSize: '29px',
                offsetY: -10,
              },
              value: {
                show: true,
                fontSize: '26px',
                color: isDark ? '#bfc9d4' : undefined,
                offsetY: 16,
                formatter: (val: string) => {
                  return val;
                },
              },
              total: {
                show: true,
                label: 'Total',
                color: '#888ea8',
                fontSize: '29px',
                formatter: (w: ApexChartContext) => {
                  const total = w.globals.seriesTotals.reduce(
                    (a: number, b: number) => {
                      return a + b;
                    },
                    0,
                  );
                  return total.toString();
                },
              },
            },
          },
        },
      },
      labels: ['Apparel', 'Sports', 'Others'],
      states: {
        hover: {
          filter: {
            type: 'none',
          },
        },
        active: {
          filter: {
            type: 'none',
          },
        },
      },
    },
  });
  const totalOrders = (): TotalOrders => ({
    series: [
      {
        name: 'Sales',
        data: [28, 40, 36, 52, 38, 60, 38, 52, 36, 40],
      },
    ],
    options: {
      chart: {
        height: 290,
        type: 'area',
        fontFamily: 'Nunito, sans-serif',
        sparkline: {
          enabled: true,
        },
      },
      stroke: {
        curve: 'smooth',
        width: 2,
      },
      colors: isDark ? ['#00ab55'] : ['#00ab55'],
      labels: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
      yaxis: {
        min: 0,
        show: false,
      },
      grid: {
        padding: {
          top: 125,
          right: 0,
          bottom: 0,
          left: 0,
        },
      },
      fill: {
        opacity: 1,
        type: 'gradient',
        gradient: {
          type: 'vertical',
          shadeIntensity: 1,
          inverseColors: !1,
          opacityFrom: 0.3,
          opacityTo: 0.05,
          stops: [100, 100],
        },
      },
      tooltip: {
        x: {
          show: false,
        },
      },
    },
  });

  return (
    <div>
      <ul className='flex space-x-2 rtl:space-x-reverse'>
        <li>
          <Link href='/' className='text-primary hover:underline'>
            Dashboard
          </Link>
        </li>
        <li className="before:content-['/'] ltr:before:mr-2 rtl:before:ml-2">
          <span>Sales</span>
        </li>
      </ul>

      <div className='pt-5'>
        <div className='mb-6 grid gap-6 xl:grid-cols-3'>
          <div className='panel h-full xl:col-span-2'>
            <div className='dark:text-white-light mb-5 flex items-center justify-between'>
              <h5 className='text-lg font-semibold'>Revenue</h5>
              <div className='dropdown'>
                <Dropdown
                  offset={[0, 1]}
                  placement={`${isRtl ? 'bottom-start' : 'bottom-end'}`}
                  button={
                    <MoreHorizontal className='hover:!text-primary text-black/70 dark:text-white/70' />
                  }
                >
                  <ul>
                    <li>
                      <button type='button'>Weekly</button>
                    </li>
                    <li>
                      <button type='button'>Monthly</button>
                    </li>
                    <li>
                      <button type='button'>Yearly</button>
                    </li>
                  </ul>
                </Dropdown>
              </div>
            </div>
            <p className='dark:text-white-light/90 text-lg'>
              Total Profit <span className='text-primary ml-2'>$10,840</span>
            </p>
            <div className='relative'>
              <div className='rounded-lg bg-white dark:bg-black'>
                {isMounted ? (
                  <ReactApexChart
                    series={revenueChart(isDark).series}
                    options={revenueChart(isDark).options}
                    type='area'
                    height={325}
                    width='100%'
                  />
                ) : (
                  <div className='bg-white-light/30 dark:bg-dark grid min-h-[325px] place-content-center dark:bg-opacity-[0.08] '>
                    <span className='inline-flex h-5 w-5 animate-spin rounded-full  border-2 border-black !border-l-transparent dark:border-white'></span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className='panel h-full'>
            <div className='mb-5 flex items-center'>
              <h5 className='dark:text-white-light text-lg font-semibold'>
                Sales By Category
              </h5>
            </div>
            <div>
              <div className='rounded-lg bg-white dark:bg-black'>
                {isMounted ? (
                  <ReactApexChart
                    series={salesByCategory(isDark).series}
                    options={salesByCategory(isDark).options}
                    type='donut'
                    height={460}
                    width='100%'
                  />
                ) : (
                  <div className='bg-white-light/30 dark:bg-dark grid min-h-[325px] place-content-center dark:bg-opacity-[0.08] '>
                    <span className='inline-flex h-5 w-5 animate-spin rounded-full  border-2 border-black !border-l-transparent dark:border-white'></span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className='mb-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3'>
          <div className='panel h-full sm:col-span-2 xl:col-span-1'>
            <div className='mb-5 flex items-center'>
              <h5 className='dark:text-white-light text-lg font-semibold'>
                Daily Sales{' '}
                <span className='text-white-dark block text-sm font-normal'>
                  Go to columns for details.
                </span>
              </h5>
              <div className='relative ltr:ml-auto rtl:mr-auto'>
                <div className='text-warning dark:bg-warning grid h-11 w-11 place-content-center rounded-full bg-[#ffeccb] dark:text-[#ffeccb]'>
                  <DollarSign />
                </div>
              </div>
            </div>
            <div>
              <div className='rounded-lg bg-white dark:bg-black'>
                {isMounted ? (
                  <ReactApexChart
                    series={dailySales().series}
                    options={dailySales().options}
                    type='bar'
                    height={160}
                    width='100%'
                  />
                ) : (
                  <div className='bg-white-light/30 dark:bg-dark grid min-h-[325px] place-content-center dark:bg-opacity-[0.08] '>
                    <span className='inline-flex h-5 w-5 animate-spin rounded-full  border-2 border-black !border-l-transparent dark:border-white'></span>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className='panel h-full'>
            <div className='dark:text-white-light mb-5 flex items-center justify-between'>
              <h5 className='text-lg font-semibold'>Summary</h5>
              <div className='dropdown'>
                <Dropdown
                  placement={`${isRtl ? 'bottom-start' : 'bottom-end'}`}
                  button={
                    <MoreHorizontal className='hover:!text-primary h-5 w-5 text-black/70 dark:text-white/70' />
                  }
                >
                  <ul>
                    <li>
                      <button type='button'>View Report</button>
                    </li>
                    <li>
                      <button type='button'>Edit Report</button>
                    </li>
                    <li>
                      <button type='button'>Mark as Done</button>
                    </li>
                  </ul>
                </Dropdown>
              </div>
            </div>
            <div className='space-y-9'>
              <div className='flex items-center'>
                <div className='h-9 w-9 ltr:mr-3 rtl:ml-3'>
                  <div className='bg-secondary-light text-secondary dark:bg-secondary dark:text-secondary-light  grid h-9 w-9 place-content-center rounded-full'>
                    <Inbox />
                  </div>
                </div>
                <div className='flex-1'>
                  <div className='text-white-dark mb-2 flex font-semibold'>
                    <h6>Income</h6>
                    <p className='ltr:ml-auto rtl:mr-auto'>$92,600</p>
                  </div>
                  <div className='bg-dark-light h-2 rounded-full shadow dark:bg-[#1b2e4b]'>
                    <div className='h-full w-11/12 rounded-full bg-gradient-to-r from-[#7579ff] to-[#b224ef]'></div>
                  </div>
                </div>
              </div>
              <div className='flex items-center'>
                <div className='h-9 w-9 ltr:mr-3 rtl:ml-3'>
                  <div className='bg-success-light text-success dark:bg-success dark:text-success-light grid h-9 w-9 place-content-center rounded-full'>
                    <Tag />
                  </div>
                </div>
                <div className='flex-1'>
                  <div className='text-white-dark mb-2 flex font-semibold'>
                    <h6>Profit</h6>
                    <p className='ltr:ml-auto rtl:mr-auto'>$37,515</p>
                  </div>
                  <div className='bg-dark-light h-2 w-full rounded-full shadow dark:bg-[#1b2e4b]'>
                    <div
                      className='h-full w-full rounded-full bg-gradient-to-r from-[#3cba92] to-[#0ba360]'
                      style={{ width: '65%' }}
                    ></div>
                  </div>
                </div>
              </div>
              <div className='flex items-center'>
                <div className='h-9 w-9 ltr:mr-3 rtl:ml-3'>
                  <div className='bg-warning-light text-warning dark:bg-warning dark:text-warning-light grid h-9 w-9 place-content-center rounded-full'>
                    <CreditCard />
                  </div>
                </div>
                <div className='flex-1'>
                  <div className='text-white-dark mb-2 flex font-semibold'>
                    <h6>Expenses</h6>
                    <p className='ltr:ml-auto rtl:mr-auto'>$55,085</p>
                  </div>
                  <div className='bg-dark-light h-2 w-full rounded-full shadow dark:bg-[#1b2e4b]'>
                    <div
                      className='h-full w-full rounded-full bg-gradient-to-r from-[#f09819] to-[#ff5858]'
                      style={{ width: '80%' }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className='panel h-full p-0'>
            <div className='absolute flex w-full items-center justify-between p-5'>
              <div className='relative'>
                <div className='bg-success-light text-success dark:bg-success dark:text-success-light flex h-11 w-11 items-center justify-center rounded-lg'>
                  <ShoppingCart />
                </div>
              </div>
              <h5 className='dark:text-white-light text-2xl font-semibold ltr:text-right rtl:text-left'>
                3,192{' '}
                <span className='block text-sm font-normal'>Total Orders</span>
              </h5>
            </div>
            <div className='rounded-lg bg-transparent'>
              {/* loader */}
              {isMounted ? (
                <ReactApexChart
                  series={totalOrders().series}
                  options={totalOrders().options}
                  type='area'
                  height={290}
                  width='100%'
                />
              ) : (
                <div className='bg-white-light/30 dark:bg-dark grid min-h-[325px] place-content-center dark:bg-opacity-[0.08] '>
                  <span className='inline-flex h-5 w-5 animate-spin rounded-full  border-2 border-black !border-l-transparent dark:border-white'></span>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className='mb-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3'>
          <div className='panel h-full pb-0 sm:col-span-2 xl:col-span-1'>
            <h5 className='dark:text-white-light mb-5 text-lg font-semibold'>
              Recent Activities
            </h5>
            <PerfectScrollbar
              className='relative mb-4 h-[290px] ltr:-mr-3 ltr:pr-3 rtl:-ml-3 rtl:pl-3'
              options={{ suppressScrollX: true }}
            >
              <div className='cursor-pointer text-sm'>
                <div className='group relative flex items-center py-1.5'>
                  <div className='bg-primary h-1.5 w-1.5 rounded-full ltr:mr-1 rtl:ml-1.5'></div>
                  <div className='flex-1'>Updated Server Logs</div>
                  <div className='text-white-dark text-xs ltr:ml-auto rtl:mr-auto dark:text-gray-500'>
                    Just Now
                  </div>

                  <span className='badge badge-outline-primary bg-primary-light absolute text-xs opacity-0 group-hover:opacity-100 ltr:right-0 rtl:left-0 dark:bg-black'>
                    Pending
                  </span>
                </div>
                <div className='group relative flex items-center py-1.5'>
                  <div className='bg-success h-1.5 w-1.5 rounded-full ltr:mr-1 rtl:ml-1.5'></div>
                  <div className='flex-1'>Send Mail to HR and Admin</div>
                  <div className='text-white-dark text-xs ltr:ml-auto rtl:mr-auto dark:text-gray-500'>
                    2 min ago
                  </div>

                  <span className='badge badge-outline-success bg-success-light absolute text-xs opacity-0 group-hover:opacity-100 ltr:right-0 rtl:left-0 dark:bg-black'>
                    Completed
                  </span>
                </div>
                <div className='group relative flex items-center py-1.5'>
                  <div className='bg-danger h-1.5 w-1.5 rounded-full ltr:mr-1 rtl:ml-1.5'></div>
                  <div className='flex-1'>Backup Files EOD</div>
                  <div className='text-white-dark text-xs ltr:ml-auto rtl:mr-auto dark:text-gray-500'>
                    14:00
                  </div>

                  <span className='badge badge-outline-danger bg-danger-light absolute text-xs opacity-0 group-hover:opacity-100 ltr:right-0 rtl:left-0 dark:bg-black'>
                    Pending
                  </span>
                </div>
                <div className='group relative flex items-center py-1.5'>
                  <div className='h-1.5 w-1.5 rounded-full bg-black ltr:mr-1 rtl:ml-1.5'></div>
                  <div className='flex-1'>Collect documents from Sara</div>
                  <div className='text-white-dark text-xs ltr:ml-auto rtl:mr-auto dark:text-gray-500'>
                    16:00
                  </div>

                  <span className='badge badge-outline-dark bg-dark-light absolute text-xs opacity-0 group-hover:opacity-100 ltr:right-0 rtl:left-0 dark:bg-black'>
                    Completed
                  </span>
                </div>
                <div className='group relative flex items-center py-1.5'>
                  <div className='bg-warning h-1.5 w-1.5 rounded-full ltr:mr-1 rtl:ml-1.5'></div>
                  <div className='flex-1'>
                    Conference call with Marketing Manager.
                  </div>
                  <div className='text-white-dark text-xs ltr:ml-auto rtl:mr-auto dark:text-gray-500'>
                    17:00
                  </div>

                  <span className='badge badge-outline-warning bg-warning-light absolute text-xs opacity-0 group-hover:opacity-100 ltr:right-0 rtl:left-0 dark:bg-black'>
                    In progress
                  </span>
                </div>
                <div className='group relative flex items-center py-1.5'>
                  <div className='bg-info h-1.5 w-1.5 rounded-full ltr:mr-1 rtl:ml-1.5'></div>
                  <div className='flex-1'>Rebooted Server</div>
                  <div className='text-white-dark text-xs ltr:ml-auto rtl:mr-auto dark:text-gray-500'>
                    17:00
                  </div>

                  <span className='badge badge-outline-info bg-info-light absolute text-xs opacity-0 group-hover:opacity-100 ltr:right-0 rtl:left-0 dark:bg-black'>
                    Completed
                  </span>
                </div>
                <div className='group relative flex items-center py-1.5'>
                  <div className='bg-secondary h-1.5 w-1.5 rounded-full ltr:mr-1 rtl:ml-1.5'></div>
                  <div className='flex-1'>
                    Send contract details to Freelancer
                  </div>
                  <div className='text-white-dark text-xs ltr:ml-auto rtl:mr-auto dark:text-gray-500'>
                    18:00
                  </div>

                  <span className='badge badge-outline-secondary bg-secondary-light absolute text-xs opacity-0 group-hover:opacity-100 ltr:right-0 rtl:left-0 dark:bg-black'>
                    Pending
                  </span>
                </div>
                <div className='group relative flex items-center py-1.5'>
                  <div className='bg-primary h-1.5 w-1.5 rounded-full ltr:mr-1 rtl:ml-1.5'></div>
                  <div className='flex-1'>Updated Server Logs</div>
                  <div className='text-white-dark text-xs ltr:ml-auto rtl:mr-auto dark:text-gray-500'>
                    Just Now
                  </div>

                  <span className='badge badge-outline-primary bg-primary-light absolute text-xs opacity-0 group-hover:opacity-100 ltr:right-0 rtl:left-0 dark:bg-black'>
                    Pending
                  </span>
                </div>
                <div className='group relative flex items-center py-1.5'>
                  <div className='bg-success h-1.5 w-1.5 rounded-full ltr:mr-1 rtl:ml-1.5'></div>
                  <div className='flex-1'>Send Mail to HR and Admin</div>
                  <div className='text-white-dark text-xs ltr:ml-auto rtl:mr-auto dark:text-gray-500'>
                    2 min ago
                  </div>

                  <span className='badge badge-outline-success bg-success-light absolute text-xs opacity-0 group-hover:opacity-100 ltr:right-0 rtl:left-0 dark:bg-black'>
                    Completed
                  </span>
                </div>
                <div className='group relative flex items-center py-1.5'>
                  <div className='bg-danger h-1.5 w-1.5 rounded-full ltr:mr-1 rtl:ml-1.5'></div>
                  <div className='flex-1'>Backup Files EOD</div>
                  <div className='text-white-dark text-xs ltr:ml-auto rtl:mr-auto dark:text-gray-500'>
                    14:00
                  </div>

                  <span className='badge badge-outline-danger bg-danger-light absolute text-xs opacity-0 group-hover:opacity-100 ltr:right-0 rtl:left-0 dark:bg-black'>
                    Pending
                  </span>
                </div>
                <div className='group relative flex items-center py-1.5'>
                  <div className='h-1.5 w-1.5 rounded-full bg-black ltr:mr-1 rtl:ml-1.5'></div>
                  <div className='flex-1'>Collect documents from Sara</div>
                  <div className='text-white-dark text-xs ltr:ml-auto rtl:mr-auto dark:text-gray-500'>
                    16:00
                  </div>

                  <span className='badge badge-outline-dark bg-dark-light absolute text-xs opacity-0 group-hover:opacity-100 ltr:right-0 rtl:left-0 dark:bg-black'>
                    Completed
                  </span>
                </div>
                <div className='group relative flex items-center py-1.5'>
                  <div className='bg-warning h-1.5 w-1.5 rounded-full ltr:mr-1 rtl:ml-1.5'></div>
                  <div className='flex-1'>
                    Conference call with Marketing Manager.
                  </div>
                  <div className='text-white-dark text-xs ltr:ml-auto rtl:mr-auto dark:text-gray-500'>
                    17:00
                  </div>

                  <span className='badge badge-outline-warning bg-warning-light absolute text-xs opacity-0 group-hover:opacity-100 ltr:right-0 rtl:left-0 dark:bg-black'>
                    In progress
                  </span>
                </div>
                <div className='group relative flex items-center py-1.5'>
                  <div className='bg-info h-1.5 w-1.5 rounded-full ltr:mr-1 rtl:ml-1.5'></div>
                  <div className='flex-1'>Rebooted Server</div>
                  <div className='text-white-dark text-xs ltr:ml-auto rtl:mr-auto dark:text-gray-500'>
                    17:00
                  </div>

                  <span className='badge badge-outline-info bg-info-light absolute text-xs opacity-0 group-hover:opacity-100 ltr:right-0 rtl:left-0 dark:bg-black'>
                    Completed
                  </span>
                </div>
                <div className='group relative flex items-center py-1.5'>
                  <div className='bg-secondary h-1.5 w-1.5 rounded-full ltr:mr-1 rtl:ml-1.5'></div>
                  <div className='flex-1'>
                    Send contract details to Freelancer
                  </div>
                  <div className='text-white-dark text-xs ltr:ml-auto rtl:mr-auto dark:text-gray-500'>
                    18:00
                  </div>

                  <span className='badge badge-outline-secondary bg-secondary-light absolute text-xs opacity-0 group-hover:opacity-100 ltr:right-0 rtl:left-0 dark:bg-black'>
                    Pending
                  </span>
                </div>
              </div>
            </PerfectScrollbar>
            <div className='border-white-light border-t dark:border-white/10'>
              <button
                type='button'
                className='hover:text-primary group group flex w-full items-center justify-center p-4 font-semibold'
              >
                View All
                <ArrowLeft className='transition duration-300 group-hover:translate-x-1 ltr:ml-1 rtl:mr-1 rtl:rotate-180 rtl:group-hover:-translate-x-1' />
              </button>
            </div>
          </div>
          <div className='panel h-full'>
            <div className='dark:text-white-light mb-5 flex items-center justify-between'>
              <h5 className='text-lg font-semibold'>Transactions</h5>
              <div className='dropdown'>
                <Dropdown
                  placement={`${isRtl ? 'bottom-start' : 'bottom-end'}`}
                  button={
                    <MoreHorizontal className='hover:!text-primary text-black/70 dark:text-white/70' />
                  }
                >
                  <ul>
                    <li>
                      <button type='button'>View Report</button>
                    </li>
                    <li>
                      <button type='button'>Edit Report</button>
                    </li>
                    <li>
                      <button type='button'>Mark as Done</button>
                    </li>
                  </ul>
                </Dropdown>
              </div>
            </div>
            <div>
              <div className='space-y-6'>
                <div className='flex'>
                  <span className='bg-success-light text-success dark:bg-success dark:text-success-light grid h-9 w-9 shrink-0 place-content-center rounded-md text-base'>
                    SP
                  </span>
                  <div className='flex-1 px-3'>
                    <div>Shaun Park</div>
                    <div className='text-white-dark text-xs dark:text-gray-500'>
                      10 Jan 1:00PM
                    </div>
                  </div>
                  <span className='text-success whitespace-pre px-1 text-base ltr:ml-auto rtl:mr-auto'>
                    +$36.11
                  </span>
                </div>
                <div className='flex'>
                  <span className='bg-warning-light text-warning dark:bg-warning dark:text-warning-light grid h-9 w-9 shrink-0 place-content-center rounded-md'>
                    <Banknote />
                  </span>
                  <div className='flex-1 px-3'>
                    <div>Cash withdrawal</div>
                    <div className='text-white-dark text-xs dark:text-gray-500'>
                      04 Jan 1:00PM
                    </div>
                  </div>
                  <span className='text-danger whitespace-pre px-1 text-base ltr:ml-auto rtl:mr-auto'>
                    -$16.44
                  </span>
                </div>
                <div className='flex'>
                  <span className='bg-danger-light text-danger dark:bg-danger dark:text-danger-light grid h-9 w-9 shrink-0 place-content-center rounded-md'>
                    <User className='h-6 w-6' />
                  </span>
                  <div className='flex-1 px-3'>
                    <div>Amy Diaz</div>
                    <div className='text-white-dark text-xs dark:text-gray-500'>
                      10 Jan 1:00PM
                    </div>
                  </div>
                  <span className='text-success whitespace-pre px-1 text-base ltr:ml-auto rtl:mr-auto'>
                    +$66.44
                  </span>
                </div>
                <div className='flex'>
                  <span className='bg-secondary-light text-secondary dark:bg-secondary dark:text-secondary-light grid h-9 w-9 shrink-0 place-content-center rounded-md'>
                    <Monitor />
                  </span>
                  <div className='flex-1 px-3'>
                    <div>Netflix</div>
                    <div className='text-white-dark text-xs dark:text-gray-500'>
                      04 Jan 1:00PM
                    </div>
                  </div>
                  <span className='text-danger whitespace-pre px-1 text-base ltr:ml-auto rtl:mr-auto'>
                    -$32.00
                  </span>
                </div>
                <div className='flex'>
                  <span className='bg-info-light text-info dark:bg-info dark:text-info-light grid h-9 w-9 shrink-0 place-content-center rounded-md text-base'>
                    DA
                  </span>
                  <div className='flex-1 px-3'>
                    <div>Daisy Anderson</div>
                    <div className='text-white-dark text-xs dark:text-gray-500'>
                      10 Jan 1:00PM
                    </div>
                  </div>
                  <span className='text-success whitespace-pre px-1 text-base ltr:ml-auto rtl:mr-auto'>
                    +$10.08
                  </span>
                </div>
                <div className='flex'>
                  <span className='bg-primary-light text-primary dark:bg-primary dark:text-primary-light grid h-9 w-9 shrink-0 place-content-center rounded-md'>
                    <Zap />
                  </span>
                  <div className='flex-1 px-3'>
                    <div>Electricity Bill</div>
                    <div className='text-white-dark text-xs dark:text-gray-500'>
                      04 Jan 1:00PM
                    </div>
                  </div>
                  <span className='text-danger whitespace-pre px-1 text-base ltr:ml-auto rtl:mr-auto'>
                    -$22.00
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className='panel h-full overflow-hidden border-0 p-0'>
            <div className='min-h-[190px] bg-gradient-to-r from-[#4361ee] to-[#160f6b] p-6'>
              <div className='mb-6 flex items-center justify-between'>
                <div className='flex items-center rounded-full bg-black/50 p-1 font-semibold text-white ltr:pr-3 rtl:pl-3'>
                  <Image
                    className='block h-8 w-8 rounded-full border-2 border-white/50 object-cover ltr:mr-1 rtl:ml-1'
                    src='/assets/images/profile-34.jpeg'
                    alt='avatar'
                    width={32}
                    height={32}
                  />
                  Alan Green
                </div>
                <button
                  type='button'
                  className='flex h-9 w-9 items-center justify-between rounded-md bg-black text-white hover:opacity-80 ltr:ml-auto rtl:mr-auto'
                >
                  <Plus className='m-auto h-6 w-6' />
                </button>
              </div>
              <div className='flex items-center justify-between text-white'>
                <p className='text-xl'>Wallet Balance</p>
                <h5 className='text-2xl ltr:ml-auto rtl:mr-auto'>
                  <span className='text-white-light'>$</span>2953
                </h5>
              </div>
            </div>
            <div className='-mt-12 grid grid-cols-2 gap-2 px-8'>
              <div className='rounded-md bg-white px-4 py-2.5 shadow dark:bg-[#060818]'>
                <span className='mb-4 flex items-center justify-between dark:text-white'>
                  Received
                  <ChevronDown className='text-success h-4 w-4 rotate-180' />
                </span>
                <div className='btn w-full  border-0 bg-[#ebedf2] py-1 text-base text-[#515365] shadow-none dark:bg-black dark:text-[#bfc9d4]'>
                  $97.99
                </div>
              </div>
              <div className='rounded-md bg-white px-4 py-2.5 shadow dark:bg-[#060818]'>
                <span className='mb-4 flex items-center justify-between dark:text-white'>
                  Spent
                  <ChevronDown className='text-danger h-4 w-4' />
                </span>
                <div className='btn w-full  border-0 bg-[#ebedf2] py-1 text-base text-[#515365] shadow-none dark:bg-black dark:text-[#bfc9d4]'>
                  $53.00
                </div>
              </div>
            </div>
            <div className='p-5'>
              <div className='mb-5'>
                <span className='rounded-full bg-[#1b2e4b] px-4 py-1.5 text-xs text-white before:inline-block before:h-1.5 before:w-1.5 before:rounded-full before:bg-white ltr:before:mr-2 rtl:before:ml-2'>
                  Pending
                </span>
              </div>
              <div className='mb-5 space-y-1'>
                <div className='flex items-center justify-between'>
                  <p className='font-semibold text-[#515365]'>Netflix</p>
                  <p className='text-base'>
                    <span>$</span> <span className='font-semibold'>13.85</span>
                  </p>
                </div>
                <div className='flex items-center justify-between'>
                  <p className='font-semibold text-[#515365]'>BlueHost VPN</p>
                  <p className='text-base'>
                    <span>$</span> <span className='font-semibold '>15.66</span>
                  </p>
                </div>
              </div>
              <div className='flex justify-around px-2 text-center'>
                <button
                  type='button'
                  className='btn btn-secondary ltr:mr-2 rtl:ml-2'
                >
                  View Details
                </button>
                <button type='button' className='btn btn-success'>
                  Pay Now $29.51
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
          <div className='panel h-full w-full'>
            <div className='mb-5 flex items-center justify-between'>
              <h5 className='dark:text-white-light text-lg font-semibold'>
                Recent Orders
              </h5>
            </div>
            <div className='table-responsive'>
              <table>
                <thead>
                  <tr>
                    <th className='ltr:rounded-l-md rtl:rounded-r-md'>
                      Customer
                    </th>
                    <th>Product</th>
                    <th>Invoice</th>
                    <th>Price</th>
                    <th className='ltr:rounded-r-md rtl:rounded-l-md'>
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className='text-white-dark dark:hover:text-white-light/90 group hover:text-black'>
                    <td className='min-w-[150px] text-black dark:text-white'>
                      <div className='flex items-center'>
                        <Image
                          className='h-8 w-8 rounded-md object-cover ltr:mr-3 rtl:ml-3'
                          src='/assets/images/profile-6.jpeg'
                          alt='avatar'
                          width={32}
                          height={32}
                        />
                        <span className='whitespace-nowrap'>Luke Ivory</span>
                      </div>
                    </td>
                    <td className='text-primary'>Headphone</td>
                    <td>
                      <Link href='src/app/(dashboard)/apps/invoice/preview'>
                        #46894
                      </Link>
                    </td>
                    <td>$56.07</td>
                    <td>
                      <span className='badge bg-success shadow-md dark:group-hover:bg-transparent'>
                        Paid
                      </span>
                    </td>
                  </tr>
                  <tr className='text-white-dark dark:hover:text-white-light/90 group hover:text-black'>
                    <td className='text-black dark:text-white'>
                      <div className='flex items-center'>
                        <Image
                          className='h-8 w-8 rounded-md object-cover ltr:mr-3 rtl:ml-3'
                          src='/assets/images/profile-7.jpeg'
                          alt='avatar'
                          width={32}
                          height={32}
                        />
                        <span className='whitespace-nowrap'>Andy King</span>
                      </div>
                    </td>
                    <td className='text-info'>Nike Sport</td>
                    <td>
                      <Link href='src/app/(dashboard)/apps/invoice/preview'>
                        #76894
                      </Link>
                    </td>
                    <td>$126.04</td>
                    <td>
                      <span className='badge bg-secondary shadow-md dark:group-hover:bg-transparent'>
                        Shipped
                      </span>
                    </td>
                  </tr>
                  <tr className='text-white-dark dark:hover:text-white-light/90 group hover:text-black'>
                    <td className='text-black dark:text-white'>
                      <div className='flex items-center'>
                        <Image
                          className='h-8 w-8 rounded-md object-cover ltr:mr-3 rtl:ml-3'
                          src='/assets/images/profile-8.jpeg'
                          alt='avatar'
                          width={32}
                          height={32}
                        />
                        <span className='whitespace-nowrap'>Laurie Fox</span>
                      </div>
                    </td>
                    <td className='text-warning'>Sunglasses</td>
                    <td>
                      <Link href='src/app/(dashboard)/apps/invoice/preview'>
                        #66894
                      </Link>
                    </td>
                    <td>$56.07</td>
                    <td>
                      <span className='badge bg-success shadow-md dark:group-hover:bg-transparent'>
                        Paid
                      </span>
                    </td>
                  </tr>
                  <tr className='text-white-dark dark:hover:text-white-light/90 group hover:text-black'>
                    <td className='text-black dark:text-white'>
                      <div className='flex items-center'>
                        <Image
                          className='h-8 w-8 rounded-md object-cover ltr:mr-3 rtl:ml-3'
                          src='/assets/images/profile-9.jpeg'
                          alt='avatar'
                          width={32}
                          height={32}
                        />
                        <span className='whitespace-nowrap'>Ryan Collins</span>
                      </div>
                    </td>
                    <td className='text-danger'>Sport</td>
                    <td>
                      <button type='button'>#75844</button>
                    </td>
                    <td>$110.00</td>
                    <td>
                      <span className='badge bg-secondary shadow-md dark:group-hover:bg-transparent'>
                        Shipped
                      </span>
                    </td>
                  </tr>
                  <tr className='text-white-dark dark:hover:text-white-light/90 group hover:text-black'>
                    <td className='text-black dark:text-white'>
                      <div className='flex items-center'>
                        <Image
                          className='h-8 w-8 rounded-md object-cover ltr:mr-3 rtl:ml-3'
                          src='/assets/images/profile-10.jpeg'
                          alt='avatar'
                          width={32}
                          height={32}
                        />
                        <span className='whitespace-nowrap'>Irene Collins</span>
                      </div>
                    </td>
                    <td className='text-secondary'>Speakers</td>
                    <td>
                      <Link href='src/app/(dashboard)/apps/invoice/preview'>
                        #46894
                      </Link>
                    </td>
                    <td>$56.07</td>
                    <td>
                      <span className='badge bg-success shadow-md dark:group-hover:bg-transparent'>
                        Paid
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className='panel h-full w-full'>
            <div className='mb-5 flex items-center justify-between'>
              <h5 className='dark:text-white-light text-lg font-semibold'>
                Top Selling Product
              </h5>
            </div>
            <div className='table-responsive'>
              <table>
                <thead>
                  <tr className='border-b-0'>
                    <th className='ltr:rounded-l-md rtl:rounded-r-md'>
                      Product
                    </th>
                    <th>Price</th>
                    <th>Discount</th>
                    <th>Sold</th>
                    <th className='ltr:rounded-r-md rtl:rounded-l-md'>
                      Source
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className='text-white-dark dark:hover:text-white-light/90 group hover:text-black'>
                    <td className='min-w-[150px] text-black dark:text-white'>
                      <div className='flex'>
                        <Image
                          className='h-8 w-8 rounded-md object-cover ltr:mr-3 rtl:ml-3'
                          src='/assets/images/product-headphones.jpg'
                          alt='avatar'
                          width={32}
                          height={32}
                        />
                        <p className='whitespace-nowrap'>
                          Headphone{' '}
                          <span className='text-primary block text-xs'>
                            Digital
                          </span>
                        </p>
                      </div>
                    </td>
                    <td>$168.09</td>
                    <td>$60.09</td>
                    <td>170</td>
                    <td>
                      <button
                        type='button'
                        className='text-danger flex items-center'
                      >
                        <ChevronRight className='ltr:mr-1 rtl:ml-1 rtl:rotate-180' />
                        Direct
                      </button>
                    </td>
                  </tr>
                  <tr className='text-white-dark dark:hover:text-white-light/90 group hover:text-black'>
                    <td className='text-black dark:text-white'>
                      <div className='flex'>
                        <Image
                          className='h-8 w-8 rounded-md object-cover ltr:mr-3 rtl:ml-3'
                          src='/assets/images/product-shoes.jpg'
                          alt='avatar'
                          width={32}
                          height={32}
                        />
                        <p className='whitespace-nowrap'>
                          Shoes{' '}
                          <span className='text-warning block text-xs'>
                            Fashion
                          </span>
                        </p>
                      </div>
                    </td>
                    <td>$126.04</td>
                    <td>$47.09</td>
                    <td>130</td>
                    <td>
                      <button
                        type='button'
                        className='text-success flex items-center'
                      >
                        <ChevronRight className='ltr:mr-1 rtl:ml-1 rtl:rotate-180' />
                        Google
                      </button>
                    </td>
                  </tr>
                  <tr className='text-white-dark dark:hover:text-white-light/90 group hover:text-black'>
                    <td className='text-black dark:text-white'>
                      <div className='flex'>
                        <Image
                          className='h-8 w-8 rounded-md object-cover ltr:mr-3 rtl:ml-3'
                          src='/assets/images/product-watch.jpg'
                          alt='avatar'
                          width={32}
                          height={32}
                        />
                        <p className='whitespace-nowrap'>
                          Watch{' '}
                          <span className='text-danger block text-xs'>
                            Accessories
                          </span>
                        </p>
                      </div>
                    </td>
                    <td>$56.07</td>
                    <td>$20.00</td>
                    <td>66</td>
                    <td>
                      <button
                        type='button'
                        className='text-warning flex items-center'
                      >
                        <ChevronRight className='ltr:mr-1 rtl:ml-1 rtl:rotate-180' />
                        Ads
                      </button>
                    </td>
                  </tr>
                  <tr className='text-white-dark dark:hover:text-white-light/90 group hover:text-black'>
                    <td className='text-black dark:text-white'>
                      <div className='flex'>
                        <Image
                          className='h-8 w-8 rounded-md object-cover ltr:mr-3 rtl:ml-3'
                          src='/assets/images/product-laptop.jpg'
                          alt='avatar'
                          width={32}
                          height={32}
                        />
                        <p className='whitespace-nowrap'>
                          Laptop{' '}
                          <span className='text-primary block text-xs'>
                            Digital
                          </span>
                        </p>
                      </div>
                    </td>
                    <td>$110.00</td>
                    <td>$33.00</td>
                    <td>35</td>
                    <td>
                      <button
                        type='button'
                        className='text-secondary flex items-center'
                      >
                        <ChevronRight className='ltr:mr-1 rtl:ml-1 rtl:rotate-180' />
                        Email
                      </button>
                    </td>
                  </tr>
                  <tr className='text-white-dark dark:hover:text-white-light/90 group hover:text-black'>
                    <td className='text-black dark:text-white'>
                      <div className='flex'>
                        <Image
                          className='h-8 w-8 rounded-md object-cover ltr:mr-3 rtl:ml-3'
                          src='/assets/images/product-camera.jpg'
                          alt='avatar'
                          width={32}
                          height={32}
                        />
                        <p className='whitespace-nowrap'>
                          Camera{' '}
                          <span className='text-primary block text-xs'>
                            Digital
                          </span>
                        </p>
                      </div>
                    </td>
                    <td>$56.07</td>
                    <td>$26.04</td>
                    <td>30</td>
                    <td>
                      <button
                        type='button'
                        className='text-primary flex items-center'
                      >
                        <ChevronRight className='ltr:mr-1 rtl:ml-1 rtl:rotate-180' />
                        Referral
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComponentsDashboardSales;
