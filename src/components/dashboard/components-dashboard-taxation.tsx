'use client';
import { ApexOptions } from 'apexcharts';
import {
  AlertTriangle,
  ArrowRight,
  Barcode,
  Bell,
  Calculator,
  CalendarCheck,
  CheckCircle,
  ChevronDown,
  Download,
  FileEdit,
  FileText,
  Filter,
  HelpCircle,
  MoreHorizontal,
  Plus,
  Search,
  UploadCloud,
  User,
} from 'lucide-react';
import Link from 'next/link';
import React, { ReactNode, useEffect, useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import PerfectScrollbar from 'react-perfect-scrollbar';
import { useSelector } from 'react-redux';

import Dropdown from '@/components/dropdown';

import { IRootState } from '@/store';

// Core interfaces - define our data contracts
interface AppTheme {
  isDark: boolean;
  isRtl: boolean;
}

interface FilterState {
  taxPeriod: string;
  taxType: string;
  entity: string;
}

// Chart data interfaces
interface ChartSeries {
  name: string;
  data: number[];
  type?: string;
}

interface ChartOptions {
  series: ChartSeries[] | number[]; // This varies by chart type
  options: ApexOptions;
}

interface TaxRevenueChartOptions extends ChartOptions {
  series: ChartSeries[];
}

interface TaxDistributionChartOptions extends ChartOptions {
  series: number[];
}

interface TopTaxpayersChartOptions extends ChartOptions {
  series: {
    name: string;
    data: number[];
  }[];
}

// Domain specific interfaces
interface ActivityItem {
  id: string;
  title: string;
  timestamp: string;
  status: 'success' | 'pending' | 'danger' | 'warning' | 'info';
  icon: string;
}

interface TaxDocument {
  id: string;
  name: string;
  type: string;
  date: string;
  status: string;
}

interface FilingStatusItem {
  taxType: string;
  entity: string;
  months: string[];
}

interface ComplianceItem {
  type: string;
  title: string;
  message: string;
  primaryAction: string;
  secondaryAction?: string;
  colorClass: string;
  icon: ReactNode;
}

interface ReminderItem {
  type: string;
  title: string;
  message: string;
  primaryAction: string;
  secondaryAction?: string;
  colorClass: string;
  icon: ReactNode;
}

// Custom hooks
const useIsMounted = () => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return isMounted;
};

const useThemeConfig = (): AppTheme => {
  const isDark = useSelector(
    (state: IRootState) =>
      state.themeConfig.theme === 'dark' || state.themeConfig.isDarkMode,
  );
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';

  return { isDark, isRtl };
};

// Chart services - responsible for chart configurations
const ChartService = {
  createTaxRevenueChart(theme: AppTheme): TaxRevenueChartOptions {
    const { isDark, isRtl } = theme;
    return {
      series: [
        {
          name: 'Tax Due',
          type: 'line',
          data: [
            31000, 40000, 28000, 51000, 42000, 109000, 100000, 65000, 89000,
            45000, 35000, 112400,
          ],
        },
        {
          name: 'Tax Paid',
          type: 'area',
          data: [
            11000, 32000, 45000, 32000, 34000, 52000, 41000, 73000, 89000,
            98000, 99000, 98200,
          ],
        },
      ],
      options: {
        chart: {
          height: 325,
          type: 'line',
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
          width: [3, 2],
          lineCap: 'square',
        },
        colors: isDark ? ['#E7515A', '#00AB55'] : ['#E7515A', '#00AB55'],
        markers: {
          size: 4,
          colors: isDark ? ['#E7515A', '#00AB55'] : ['#E7515A', '#00AB55'],
          strokeColors: '#fff',
          strokeWidth: 2,
          hover: {
            size: 7,
          },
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
          axisBorder: { show: false },
          axisTicks: { show: false },
          crosshairs: { show: true },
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
            formatter: (value: number) => value / 1000 + 'K',
            offsetX: isRtl ? -30 : -10,
            offsetY: 0,
            style: {
              fontSize: '12px',
              cssClass: 'apexcharts-yaxis-title',
            },
          },
          opposite: isRtl,
        },
        grid: {
          borderColor: isDark ? '#191E3A' : '#E0E6ED',
          strokeDashArray: 5,
          xaxis: { lines: { show: false } },
          yaxis: { lines: { show: true } },
          padding: { top: 0, right: 0, bottom: 0, left: 0 },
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
          marker: { show: true },
          x: { show: false },
        },
        fill: {
          type: ['solid', 'gradient'],
          gradient: {
            shadeIntensity: 1,
            inverseColors: false,
            opacityFrom: 0.4,
            opacityTo: 0.1,
            stops: [20, 100],
          },
        },
      },
    };
  },

  createTaxDistributionChart(theme: AppTheme): TaxDistributionChartOptions {
    const { isDark } = theme;
    return {
      series: [45, 25, 15, 10, 5],
      options: {
        chart: {
          type: 'donut',
          height: 325,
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
          ? ['#1B55E2', '#E7515A', '#00AB55', '#FFA117', '#2196F3']
          : ['#1B55E2', '#E7515A', '#00AB55', '#FFA117', '#2196F3'],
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
                  formatter: (val: string) => val + '%',
                },
                total: {
                  show: true,
                  label: 'Total',
                  color: '#888ea8',
                  fontSize: '29px',
                  formatter: () => '100%',
                },
              },
            },
          },
        },
        labels: ['VAT', 'Income Tax', 'Withholding', 'Regional', 'Stamp Duty'],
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
    };
  },

  createTopTaxpayersChart(theme: AppTheme): TopTaxpayersChartOptions {
    const { isDark, isRtl } = theme;
    return {
      series: [
        {
          name: 'Tax Paid',
          data: [45000, 37000, 32000, 27000, 22000],
        },
      ],
      options: {
        chart: {
          type: 'bar',
          height: 300,
          fontFamily: 'Nunito, sans-serif',
          toolbar: {
            show: false,
          },
        },
        plotOptions: {
          bar: {
            horizontal: true,
            barHeight: '50%',
            distributed: false,
            borderRadius: 5,
          },
        },
        colors: ['#1B55E2'],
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
              show: false,
            },
          },
          padding: {
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
          },
        },
        dataLabels: {
          enabled: true,
          formatter: function (val: number) {
            return '$' + val.toLocaleString();
          },
          style: {
            fontSize: '12px',
            fontWeight: 'bold',
            colors: [isDark ? '#fff' : '#000'],
          },
        },
        xaxis: {
          categories: [
            'Company A',
            'Company B',
            'Branch X',
            'Branch Y',
            'Company C',
          ],
          axisBorder: {
            show: false,
          },
          axisTicks: {
            show: false,
          },
          labels: {
            style: {
              fontSize: '12px',
              cssClass: 'apexcharts-xaxis-title',
            },
          },
        },
        yaxis: {
          labels: {
            style: {
              fontSize: '12px',
              cssClass: 'apexcharts-yaxis-title',
            },
          },
          opposite: isRtl,
        },
        tooltip: {
          y: {
            formatter: (val: number) => {
              return '$' + val.toLocaleString();
            },
          },
        },
      },
    };
  },
};

// Data services - responsible for providing mock data
const DataService = {
  getActivityItems(): ActivityItem[] {
    return [
      {
        id: '1',
        title: 'VAT Monthly Report Submitted',
        timestamp: '2 min ago',
        status: 'success',
        icon: 'check',
      },
      {
        id: '2',
        title: 'Payment for PPh 21 Processed',
        timestamp: '1 hour ago',
        status: 'success',
        icon: 'invoice',
      },
      {
        id: '3',
        title: 'E-Faktur Upload Failed',
        timestamp: '3 hours ago',
        status: 'danger',
        icon: 'upload',
      },
      {
        id: '4',
        title: 'Tax Compliance Review Required',
        timestamp: 'Yesterday',
        status: 'warning',
        icon: 'alert',
      },
      {
        id: '5',
        title: 'Regional Tax Assessment Received',
        timestamp: 'Yesterday',
        status: 'warning',
        icon: 'document',
      },
      {
        id: '6',
        title: 'Annual Tax Return Approved',
        timestamp: '3 days ago',
        status: 'success',
        icon: 'check',
      },
      {
        id: '7',
        title: 'New Tax Regulation Update',
        timestamp: '5 days ago',
        status: 'info',
        icon: 'info',
      },
    ];
  },

  getTaxDocuments(): TaxDocument[] {
    return [
      {
        id: '1',
        name: 'VAT Return July 2025',
        type: 'pdf',
        date: '08 Jul 2025',
        status: 'submitted',
      },
      {
        id: '2',
        name: 'Income Tax Payment Receipt',
        type: 'pdf',
        date: '05 Jul 2025',
        status: 'processed',
      },
      {
        id: '3',
        name: 'E-Faktur Export Data',
        type: 'csv',
        date: '03 Jul 2025',
        status: 'generated',
      },
      {
        id: '4',
        name: 'Withholding Tax Certificate',
        type: 'pdf',
        date: '01 Jul 2025',
        status: 'issued',
      },
      {
        id: '5',
        name: 'Regional Tax Assessment',
        type: 'pdf',
        date: '30 Jun 2025',
        status: 'received',
      },
    ];
  },

  getFilingStatusData(): FilingStatusItem[] {
    return [
      {
        taxType: 'VAT',
        entity: 'Company A',
        months: [
          'on_time',
          'on_time',
          'on_time',
          'on_time',
          'on_time',
          'on_time',
          'missing',
          'missing',
          'missing',
          'missing',
          'missing',
          'missing',
        ],
      },
      {
        taxType: 'Income Tax',
        entity: 'Company A',
        months: [
          'on_time',
          'on_time',
          'on_time',
          'on_time',
          'on_time',
          'on_time',
          'missing',
          'missing',
          'missing',
          'missing',
          'missing',
          'missing',
        ],
      },
      {
        taxType: 'Withholding',
        entity: 'Company A',
        months: [
          'on_time',
          'on_time',
          'late',
          'on_time',
          'on_time',
          'on_time',
          'missing',
          'missing',
          'missing',
          'missing',
          'missing',
          'missing',
        ],
      },
      {
        taxType: 'VAT',
        entity: 'Branch X',
        months: [
          'on_time',
          'on_time',
          'on_time',
          'on_time',
          'on_time',
          'late',
          'missing',
          'missing',
          'missing',
          'missing',
          'missing',
          'missing',
        ],
      },
      {
        taxType: 'Income Tax',
        entity: 'Branch X',
        months: [
          'on_time',
          'late',
          'on_time',
          'on_time',
          'on_time',
          'on_time',
          'missing',
          'missing',
          'missing',
          'missing',
          'missing',
          'missing',
        ],
      },
    ];
  },

  getComplianceItems(): ComplianceItem[] {
    return [
      {
        type: 'overdue',
        title: 'Overdue',
        message: '2 filings overdue for VAT and PPh 21',
        primaryAction: 'Submit Now',
        secondaryAction: 'View',
        colorClass: 'bg-danger-light/50 dark:bg-danger/50',
        icon: <AlertTriangle className='h-5 w-5' />,
      },
      {
        type: 'pending',
        title: 'Pending',
        message: '1 payment pending approval for eFaktur',
        primaryAction: 'Approve',
        secondaryAction: 'View',
        colorClass: 'bg-warning-light/50 dark:bg-warning/50',
        icon: <CalendarCheck className='h-5 w-5' />,
      },
      {
        type: 'completed',
        title: 'Completed',
        message: '3 filings completed this month',
        primaryAction: 'View History',
        colorClass: 'bg-success-light/50 dark:bg-success/50',
        icon: <CheckCircle className='h-5 w-5' />,
      },
    ];
  },

  getReminderItems(): ReminderItem[] {
    return [
      {
        type: 'warning',
        title: 'PPh 23 payment due in 3 days',
        message:
          "Don't forget to submit the PPh 23 payment for Company A by July 10, 2025.",
        primaryAction: 'Process Now',
        secondaryAction: 'Remind Later',
        colorClass: 'bg-warning-light/50 dark:bg-warning/50',
        icon: <CalendarCheck className='h-5 w-5' />,
      },
      {
        type: 'danger',
        title: 'Failed upload on e-Faktur',
        message:
          'Your recent attempt to upload e-Faktur documents failed with error code E-112.',
        primaryAction: 'Try Again',
        secondaryAction: 'View Error',
        colorClass: 'bg-danger-light/50 dark:bg-danger/50',
        icon: <AlertTriangle className='h-5 w-5' />,
      },
      {
        type: 'info',
        title: 'New tax regulation published',
        message:
          'Government has published new regulation regarding VAT exemptions for specific industries.',
        primaryAction: 'Read More',
        colorClass: 'bg-info-light/50 dark:bg-info/50',
        icon: <FileText className='h-5 w-5' />,
      },
    ];
  },
};

// UI Utility service for common rendering functions
const UIUtilityService = {
  getStatusColor(status: string): string {
    switch (status) {
      case 'on_time':
        return 'bg-success';
      case 'late':
        return 'bg-danger';
      case 'missing':
      default:
        return 'bg-gray-400 dark:bg-gray-600';
    }
  },

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'success':
        return 'bg-success-light text-success dark:bg-success dark:text-success-light';
      case 'danger':
        return 'bg-danger-light text-danger dark:bg-danger dark:text-danger-light';
      case 'warning':
        return 'bg-warning-light text-warning dark:bg-warning dark:text-warning-light';
      case 'pending':
        return 'bg-info-light text-info dark:bg-info dark:text-info-light';
      case 'info':
        return 'bg-info-light text-info dark:bg-info dark:text-info-light';
      default:
        return 'bg-secondary-light text-secondary dark:bg-secondary dark:text-secondary-light';
    }
  },

  getIconForActivity(icon: string): ReactNode {
    switch (icon) {
      case 'check':
        return <CheckCircle className='h-5 w-5' />;
      case 'invoice':
        return <FileText className='h-5 w-5' />;
      case 'upload':
        return <UploadCloud className='h-5 w-5' />;
      case 'alert':
        return <AlertTriangle className='h-5 w-5' />;
      case 'document':
        return <FileText className='h-5 w-5' />;
      default:
        return <FileText className='h-5 w-5' />;
    }
  },

  getDocumentIcon(type: string): ReactNode {
    switch (type) {
      case 'pdf':
        return <FileText className='h-5 w-5 text-danger' />;
      case 'csv':
        return <FileText className='h-5 w-5 text-success' />;
      case 'xlsx':
        return <FileText className='h-5 w-5 text-info' />;
      default:
        return <FileText className='h-5 w-5 text-primary' />;
    }
  },
};

// Component for loading state - follows SRP
const ChartLoadingState = () => (
  <div className='grid min-h-[325px] place-content-center bg-white-light/30 dark:bg-dark dark:bg-opacity-[0.08]'>
    <span className='inline-flex h-5 w-5 animate-spin rounded-full border-2 border-black !border-l-transparent dark:border-white'></span>
  </div>
);

// Reusable components - follow SRP
const BreadcrumbNav: React.FC = () => (
  <ul className='flex space-x-2 rtl:space-x-reverse'>
    <li>
      <Link href='/' className='text-primary hover:underline'>
        Home
      </Link>
    </li>
    <li className="before:content-['/'] ltr:before:mr-2 rtl:before:ml-2">
      <Link href='/taxation' className='text-primary hover:underline'>
        Taxation
      </Link>
    </li>
    <li className="before:content-['/'] ltr:before:mr-2 rtl:before:ml-2">
      <span>Dashboard</span>
    </li>
  </ul>
);

// Header component with user actions
const DashboardHeader: React.FC = () => (
  <div className='mb-6 flex flex-wrap items-center justify-between gap-4'>
    <h1 className='text-2xl font-semibold dark:text-white-light'>
      Taxation Dashboard
    </h1>

    <div className='flex items-center gap-3'>
      <div className='flex items-center'>
        <button
          type='button'
          className='btn btn-outline-primary rounded-full p-2'
        >
          <Bell />
        </button>
      </div>
      <div className='flex items-center'>
        <button
          type='button'
          className='btn btn-outline-primary rounded-full p-2'
        >
          <HelpCircle />
        </button>
      </div>
      <div className='flex items-center'>
        <button
          type='button'
          className='btn btn-outline-primary rounded-full p-2'
        >
          <User />
        </button>
      </div>
    </div>
  </div>
);

// Filter controls component
const FilterControls: React.FC<{
  filter: FilterState;
  setFilter: React.Dispatch<React.SetStateAction<FilterState>>;
  isRtl: boolean;
}> = ({ filter, setFilter, isRtl }) => (
  <div className='mb-6 rounded-xl bg-white p-5 shadow-md dark:bg-[#121e32] flex flex-col gap-4'>
    <div
      className='
        grid grid-cols-1 
        sm:grid-cols-2 
        md:grid-cols-4 
        lg:grid-cols-5 
        gap-4 items-center
      '
    >
      {/* Tax Period */}
      <div>
        <label htmlFor='taxPeriod' className='block mb-1 text-sm font-medium'>
          Tax Period
        </label>
        <select
          id='taxPeriod'
          className='form-select w-full h-11 rounded-xl border-gray-300 focus:border-primary dark:border-gray-600 dark:bg-[#121e32]'
          value={filter.taxPeriod}
          onChange={e =>
            setFilter(prev => ({ ...prev, taxPeriod: e.target.value }))
          }
        >
          <option value='This Month'>This Month</option>
          <option value='This Quarter'>This Quarter</option>
          <option value='This Year'>This Year</option>
          <option value='Custom'>Custom</option>
        </select>
      </div>
      {/* Tax Type */}
      <div>
        <label htmlFor='taxType' className='block mb-1 text-sm font-medium'>
          Tax Type
        </label>
        <select
          id='taxType'
          className='form-select w-full h-11 rounded-xl border-gray-300 focus:border-primary dark:border-gray-600 dark:bg-[#121e32]'
          value={filter.taxType}
          onChange={e =>
            setFilter(prev => ({ ...prev, taxType: e.target.value }))
          }
        >
          <option value='All'>All</option>
          <option value='VAT'>VAT</option>
          <option value='PPh 21'>PPh 21</option>
          <option value='PPh 23/26'>PPh 23/26</option>
          <option value='Final'>Final</option>
          <option value='Regional'>Regional</option>
        </select>
      </div>
      {/* Entity/Branch */}
      <div>
        <label htmlFor='entity' className='block mb-1 text-sm font-medium'>
          Entity/Branch
        </label>
        <select
          id='entity'
          className='form-select w-full h-11 rounded-xl border-gray-300 focus:border-primary dark:border-gray-600 dark:bg-[#121e32]'
          value={filter.entity}
          onChange={e =>
            setFilter(prev => ({ ...prev, entity: e.target.value }))
          }
        >
          <option value='All'>All</option>
          <option value='Company A'>Company A</option>
          <option value='Company B'>Company B</option>
          <option value='Branch X'>Branch X</option>
          <option value='Branch Y'>Branch Y</option>
        </select>
      </div>
      {/* Search */}
      <div className='col-span-1 md:col-span-1 lg:col-span-2 relative min-w-0'>
        <label className='block mb-1 text-sm font-medium invisible lg:visible'>
          &nbsp;
        </label>
        <div className='relative'>
          <input
            type='text'
            placeholder='Search taxpayer, invoice, NPWP, etc.'
            className='form-input w-full h-11 rounded-xl border-gray-300 pl-10 focus:border-primary dark:border-gray-600 dark:bg-[#121e32]'
          />
          <span className='absolute left-3 top-1/2 -translate-y-1/2'>
            <Search className='h-5 w-5 text-gray-500' />
          </span>
        </div>
      </div>
    </div>
    {/* Buttons */}
    <div className='flex gap-2 col-span-1 md:col-span-1 lg:col-span-2 relative min-w-0'>
      <button
        type='button'
        className='btn btn-outline-info h-11 w-full flex items-center justify-center'
      >
        <Filter className='h-5 w-5 mr-2' /> Filter
      </button>
      <div className='dropdown w-full'>
        <Dropdown
          offset={[0, 5]}
          placement={`${isRtl ? 'bottom-start' : 'bottom-end'}`}
          btnClassName='btn btn-outline-primary h-11 w-full flex items-center justify-center'
          button={
            <span>
              Export <ChevronDown className='inline-block h-4 w-4' />
            </span>
          }
        >
          <ul className='w-48'>
            <li>
              <button type='button' className='w-full text-left'>
                Export Excel
              </button>
            </li>
            <li>
              <button type='button' className='w-full text-left'>
                Export PDF
              </button>
            </li>
            <li>
              <button type='button' className='w-full text-left'>
                Print
              </button>
            </li>
          </ul>
        </Dropdown>
      </div>
    </div>
  </div>
);

// Summary card component - reusable for all cards
const SummaryCard: React.FC<{
  title: string;
  value: string;
  description: string;
  icon: ReactNode;
  colorClass: string;
  buttonText: string;
  buttonClass: string;
}> = ({
  title,
  value,
  description,
  icon,
  colorClass,
  buttonText,
  buttonClass,
}) => (
  <div className='panel'>
    <div className='mb-5 flex items-center'>
      <div className={`h-11 w-11 rounded-lg ${colorClass} ltr:mr-3 rtl:ml-3`}>
        <div className='flex h-11 w-11 items-center justify-center'>{icon}</div>
      </div>
      <h5 className='text-lg font-semibold dark:text-white-light'>{title}</h5>
    </div>
    <div className='flex items-center justify-between'>
      <div>
        <p
          className='text-3xl font-bold dark:text-white-light'
          dangerouslySetInnerHTML={{ __html: value }}
        />
        <p className='text-sm text-gray-500'>{description}</p>
      </div>
      <div>
        <button className={buttonClass}>{buttonText}</button>
      </div>
    </div>
  </div>
);

// Activities feed component
const ActivityFeed: React.FC<{ items: ActivityItem[] }> = ({ items }) => {
  return (
    <div className='panel h-full lg:col-span-1'>
      <div className='mb-5 flex items-center justify-between'>
        <h5 className='text-lg font-semibold dark:text-white-light'>
          Recent Tax Activities
          <span className='block text-sm font-normal text-gray-500'>
            Latest filing events, payments, uploads, and system alerts.
          </span>
        </h5>
      </div>
      <PerfectScrollbar
        className='relative mb-4 h-[300px] ltr:-mr-3 ltr:pr-3 rtl:-ml-3 rtl:pl-3'
        options={{ suppressScrollX: true }}
      >
        <div className='cursor-pointer text-sm'>
          {items.map(item => (
            <div
              key={item.id}
              className='group relative flex items-center py-2'
            >
              <div
                className={`grid h-9 w-9 shrink-0 place-content-center rounded-md ${UIUtilityService.getStatusBadgeClass(
                  item.status,
                )} ltr:mr-3 rtl:ml-3`}
              >
                {UIUtilityService.getIconForActivity(item.icon)}
              </div>
              <div className='flex-1'>
                <div className='font-semibold text-gray-800 dark:text-white-light'>
                  {item.title}
                </div>
                <div className='text-xs text-gray-500 dark:text-gray-400'>
                  {item.timestamp}
                </div>
              </div>

              <span
                className={`absolute opacity-0 group-hover:opacity-100 ltr:right-0 rtl:left-0 ${
                  item.status === 'success'
                    ? 'text-success'
                    : item.status === 'danger'
                      ? 'text-danger'
                      : item.status === 'info'
                        ? 'text-info'
                        : 'text-warning'
                }`}
              >
                <ArrowRight className='h-5 w-5' />
              </span>
            </div>
          ))}
        </div>
      </PerfectScrollbar>
      <div className='border-t border-white-light dark:border-white/50'>
        <button
          type='button'
          className='group flex w-full items-center justify-center p-4 font-semibold text-primary hover:bg-primary-light/50'
        >
          View All Activities
          <ArrowRight className='h-4 w-4 ltr:ml-1 rtl:mr-1 rtl:rotate-180' />
        </button>
      </div>
    </div>
  );
};

// Compliance Status component
const ComplianceStatus: React.FC<{ items: ComplianceItem[] }> = ({ items }) => (
  <div className='panel h-full lg:col-span-1'>
    <div className='mb-5 flex items-center justify-between'>
      <h5 className='text-lg font-semibold dark:text-white-light'>
        Compliance Status
        <span className='block text-sm font-normal text-gray-500'>
          Displays overdue, pending, and successful compliance items.
        </span>
      </h5>
    </div>
    <div className='mb-5 space-y-4'>
      {items.map((item, index) => (
        <div key={index} className={`rounded-md ${item.colorClass} p-3`}>
          <div className='flex items-center'>
            <div
              className={`h-9 w-9 shrink-0 rounded-md ${UIUtilityService.getStatusBadgeClass(
                item.type,
              )} dark:bg-${item.type} dark:text-white ltr:mr-3 rtl:ml-3`}
            >
              <div className='flex h-9 w-9 items-center justify-center'>
                {item.icon}
              </div>
            </div>
            <div className='flex-1'>
              <h5 className={`font-semibold text-${item.type}`}>
                {item.title}
              </h5>
              <p className='text-sm'>{item.message}</p>
            </div>
          </div>
          <div className='mt-2 flex justify-end gap-2'>
            {item.secondaryAction && (
              <button
                type='button'
                className={`btn btn-sm btn-outline-${item.type} shadow-md`}
              >
                {item.secondaryAction}
              </button>
            )}
            <button
              type='button'
              className={`btn btn-sm btn-${item.type} shadow-md`}
            >
              {item.primaryAction}
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// Quick Actions component
const QuickActions: React.FC = () => (
  <div className='panel h-full lg:col-span-1'>
    <div className='mb-5 flex items-center justify-between'>
      <h5 className='text-lg font-semibold dark:text-white-light'>
        Quick Actions
        <span className='block text-sm font-normal text-gray-500'>
          Common tasks for tax operations
        </span>
      </h5>
    </div>
    <div className='grid grid-cols-2 gap-4'>
      <button
        type='button'
        className='flex flex-col items-center justify-center rounded-md bg-primary-light/50 p-4 text-primary transition hover:bg-primary hover:text-white dark:bg-primary/50'
      >
        <Barcode className='mb-2 h-8 w-8' />
        <span className='text-sm font-semibold'>Generate Billing ID</span>
      </button>

      <button
        type='button'
        className='flex flex-col items-center justify-center rounded-md bg-success-light/50 p-4 text-success transition hover:bg-success hover:text-white dark:bg-success/50'
      >
        <UploadCloud className='mb-2 h-8 w-8' />
        <span className='text-sm font-semibold'>Upload e-Faktur</span>
      </button>

      <button
        type='button'
        className='flex flex-col items-center justify-center rounded-md bg-warning-light/50 p-4 text-warning transition hover:bg-warning hover:text-white dark:bg-warning/50'
      >
        <FileEdit className='mb-2 h-8 w-8' />
        <span className='text-sm font-semibold'>Submit SPT Masa</span>
      </button>

      <button
        type='button'
        className='flex flex-col items-center justify-center rounded-md bg-info-light/50 p-4 text-info transition hover:bg-info hover:text-white dark:bg-info/50'
      >
        <Calculator className='mb-2 h-8 w-8' />
        <span className='text-sm font-semibold'>Tax Calculator</span>
      </button>

      <button
        type='button'
        className='col-span-2 flex items-center justify-center rounded-md bg-primary-light/50 p-3 text-primary transition hover:bg-primary hover:text-white dark:bg-primary/50'
      >
        <Plus className='mr-2 h-5 w-5' />
        <span className='text-sm font-semibold'>Add Entity/Branch</span>
      </button>
    </div>
  </div>
);

// Tax Documents component
const TaxDocuments: React.FC<{ documents: TaxDocument[] }> = ({
  documents,
}) => (
  <div className='panel h-full'>
    <div className='mb-5 flex items-center justify-between'>
      <h5 className='text-lg font-semibold dark:text-white-light'>
        Recent Tax Documents
        <span className='block text-sm font-normal text-gray-500'>
          Quick access to last 5 submitted/received tax documents.
        </span>
      </h5>
    </div>
    <div className='space-y-4'>
      {documents.map(doc => (
        <div
          key={doc.id}
          className='flex items-center rounded-md bg-white-light/30 p-3 dark:bg-dark dark:bg-opacity-[0.08]'
        >
          <div className='mr-3 rounded-md bg-white p-2.5 shadow dark:bg-gray-800'>
            {UIUtilityService.getDocumentIcon(doc.type)}
          </div>
          <div className='flex-1'>
            <div className='font-semibold text-gray-800 dark:text-white-light'>
              {doc.name}
            </div>
            <div className='mt-1 flex items-center text-xs'>
              <span className='text-gray-500'>{doc.date}</span>
              <span className='mx-1'>•</span>
              <span className='capitalize text-primary'>{doc.status}</span>
            </div>
          </div>
          <div className='flex items-center gap-2'>
            <button
              type='button'
              className='rounded-md p-2 hover:bg-gray-100 dark:hover:bg-gray-700'
            >
              <FileText className='h-5 w-5 text-gray-500' />
            </button>
            <button
              type='button'
              className='rounded-md p-2 hover:bg-gray-100 dark:hover:bg-gray-700'
            >
              <Download className='h-5 w-5 text-primary' />
            </button>
          </div>
        </div>
      ))}
    </div>
    <div className='mt-5 flex justify-center'>
      <button type='button' className='btn btn-outline-primary'>
        View All Documents
      </button>
    </div>
  </div>
);

// Reminders & Alerts component
const RemindersAlerts: React.FC<{ items: ReminderItem[] }> = ({ items }) => (
  <div className='panel h-full'>
    <div className='mb-5 flex items-center justify-between'>
      <h5 className='text-lg font-semibold dark:text-white-light'>
        Reminders & Alerts
      </h5>
    </div>
    <div className='space-y-4'>
      {items.map((item, index) => (
        <div key={index} className={`rounded-md ${item.colorClass} p-4`}>
          <div className='flex items-center'>
            <div
              className={`h-9 w-9 shrink-0 rounded-md bg-${item.type}-light text-${item.type} dark:bg-${item.type} dark:text-white ltr:mr-3 rtl:ml-3`}
            >
              <div className='flex h-9 w-9 items-center justify-center'>
                {item.icon}
              </div>
            </div>
            <div className='flex-1'>
              <h5 className={`font-semibold text-${item.type}`}>
                {item.title}
              </h5>
              <p className='text-sm text-gray-600 dark:text-gray-400'>
                {item.message}
              </p>
            </div>
          </div>
          <div className='mt-2 flex justify-end gap-2'>
            {item.secondaryAction && (
              <button
                type='button'
                className={`btn btn-sm btn-outline-${item.type}`}
              >
                {item.secondaryAction}
              </button>
            )}
            <button type='button' className={`btn btn-sm btn-${item.type}`}>
              {item.primaryAction}
            </button>
          </div>
        </div>
      ))}
    </div>
    <div className='mt-5 flex justify-center'>
      <button type='button' className='btn btn-outline-primary'>
        Manage Alerts
      </button>
    </div>
  </div>
);

// Filing Status component
const FilingStatus: React.FC<{
  data: FilingStatusItem[];
  isRtl: boolean;
}> = ({ data, isRtl }) => (
  <div className='panel h-full lg:col-span-2'>
    <div className='mb-5 flex items-center justify-between'>
      <h5 className='text-lg font-semibold dark:text-white-light'>
        Filing Status Overview
        <span className='block text-sm font-normal text-gray-500'>
          Monthly status table for all tax types, color-coded for compliance.
        </span>
      </h5>
      <div className='dropdown'>
        <Dropdown
          offset={[0, 1]}
          placement={`${isRtl ? 'bottom-start' : 'bottom-end'}`}
          button={
            <MoreHorizontal className='hover:!text-primary h-5 w-5 text-black/70 dark:text-white/70' />
          }
        >
          <ul>
            <li>
              <button type='button'>VAT Only</button>
            </li>
            <li>
              <button type='button'>Income Tax Only</button>
            </li>
            <li>
              <button type='button'>Show All</button>
            </li>
          </ul>
        </Dropdown>
      </div>
    </div>
    <div className='table-responsive'>
      <table>
        <thead>
          <tr>
            <th>Tax Type</th>
            <th>Branch/Entity</th>
            <th>Jan</th>
            <th>Feb</th>
            <th>Mar</th>
            <th>Apr</th>
            <th>May</th>
            <th>Jun</th>
            <th>Jul</th>
            <th>Aug</th>
            <th>Sep</th>
            <th>Oct</th>
            <th>Nov</th>
            <th>Dec</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={index}>
              <td>
                <span className='font-medium'>{row.taxType}</span>
              </td>
              <td>{row.entity}</td>
              {row.months.map((status, idx) => (
                <td key={idx} className='text-center'>
                  <span
                    className={`inline-block h-3 w-3 rounded-full ${UIUtilityService.getStatusColor(
                      status,
                    )}`}
                  ></span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

// Charts
const TaxRevenueChartComponent: React.FC<{
  theme: AppTheme;
  isMounted: boolean;
}> = ({ theme, isMounted }) => (
  <div className='panel h-full xl:col-span-2'>
    <div className='mb-5 flex items-center justify-between'>
      <h5 className='text-lg font-semibold dark:text-white-light'>
        Tax Revenue vs Payment
        <span className='block text-sm font-normal text-gray-500'>
          Comparison of tax due and payments made over time by period and tax
          type.
        </span>
      </h5>
      <div className='dropdown'>
        <Dropdown
          offset={[0, 1]}
          placement={`${theme.isRtl ? 'bottom-start' : 'bottom-end'}`}
          button={
            <MoreHorizontal className='hover:!text-primary h-5 w-5 text-black/70 dark:text-white/70' />
          }
        >
          <ul>
            <li>
              <button type='button'>Monthly</button>
            </li>
            <li>
              <button type='button'>Quarterly</button>
            </li>
            <li>
              <button type='button'>Annual</button>
            </li>
          </ul>
        </Dropdown>
      </div>
    </div>
    <div className='relative'>
      <div className='rounded-lg bg-white dark:bg-black'>
        {isMounted ? (
          <ReactApexChart
            series={ChartService.createTaxRevenueChart(theme).series}
            options={ChartService.createTaxRevenueChart(theme).options}
            type='line'
            height={325}
            width='100%'
          />
        ) : (
          <ChartLoadingState />
        )}
      </div>
    </div>
  </div>
);

const TaxDistributionChartComponent: React.FC<{
  theme: AppTheme;
  isMounted: boolean;
}> = ({ theme, isMounted }) => (
  <div className='panel h-full'>
    <div className='mb-5 flex items-center justify-between'>
      <h5 className='text-lg font-semibold dark:text-white-light'>
        Tax Distribution by Type
        <span className='block text-sm font-normal text-gray-500'>
          Proportion of each tax type in the current period.
        </span>
      </h5>
    </div>
    <div>
      <div className='rounded-lg bg-white dark:bg-black'>
        {isMounted ? (
          <ReactApexChart
            series={ChartService.createTaxDistributionChart(theme).series}
            options={ChartService.createTaxDistributionChart(theme).options}
            type='donut'
            height={325}
            width='100%'
          />
        ) : (
          <ChartLoadingState />
        )}
      </div>
    </div>
  </div>
);

const TopTaxpayersChartComponent: React.FC<{
  theme: AppTheme;
  isMounted: boolean;
}> = ({ theme, isMounted }) => (
  <div className='panel h-full lg:col-span-1'>
    <div className='mb-5 flex items-center justify-between'>
      <h5 className='text-lg font-semibold dark:text-white-light'>
        Top Taxpayers / Entities
        <span className='block text-sm font-normal text-gray-500'>
          Top 5 companies or branches by tax paid.
        </span>
      </h5>
    </div>
    <div className='rounded-lg bg-white dark:bg-black'>
      {isMounted ? (
        <ReactApexChart
          series={ChartService.createTopTaxpayersChart(theme).series}
          options={ChartService.createTopTaxpayersChart(theme).options}
          type='bar'
          height={300}
          width='100%'
        />
      ) : (
        <ChartLoadingState />
      )}
    </div>
  </div>
);

// Main component that composes all the other components
const ComponentsDashboardTaxation: React.FC = () => {
  const theme = useThemeConfig();
  const isMounted = useIsMounted();
  const [filter, setFilter] = useState<FilterState>({
    taxPeriod: 'This Month',
    taxType: 'All',
    entity: 'All',
  });

  // Get data from our services
  const activityItems = DataService.getActivityItems();
  const taxDocuments = DataService.getTaxDocuments();
  const filingStatusData = DataService.getFilingStatusData();
  const complianceItems = DataService.getComplianceItems();
  const reminderItems = DataService.getReminderItems();

  return (
    <div>
      <BreadcrumbNav />

      <div className='pt-5'>
        <DashboardHeader />
        <FilterControls
          filter={filter}
          setFilter={setFilter}
          isRtl={theme.isRtl}
        />

        {/* Summary Cards */}
        <div className='mb-6 grid gap-6 xl:grid-cols-4'>
          <SummaryCard
            title='Total Tax Payable'
            value='$112,400'
            description='Total tax liability due for all entities this period.'
            icon={<FileText />}
            colorClass='bg-primary-light text-primary dark:bg-primary dark:text-primary-light'
            buttonText='Details'
            buttonClass='rounded-lg border border-primary bg-primary-light/30 px-2 py-1 text-primary transition hover:bg-primary hover:text-white dark:bg-primary/30 dark:hover:bg-primary'
          />
          <SummaryCard
            title='Total Tax Paid'
            value='$98,200'
            description='Total tax payment successfully made for this period.'
            icon={<CheckCircle />}
            colorClass='bg-success-light text-success dark:bg-success dark:text-success-light'
            buttonText='Details'
            buttonClass='rounded-lg border border-success bg-success-light/30 px-2 py-1 text-success transition hover:bg-success hover:text-white dark:bg-success/30 dark:hover:bg-success'
          />
          <SummaryCard
            title='Outstanding Tax'
            value='$14,200'
            description='Remaining tax obligation. Attention required if overdue.'
            icon={<AlertTriangle />}
            colorClass='bg-danger-light text-danger dark:bg-danger dark:text-danger-light'
            buttonText='Pay Now'
            buttonClass='rounded-lg border border-danger bg-danger-light/30 px-2 py-1 text-danger transition hover:bg-danger hover:text-white dark:bg-danger/30 dark:hover:bg-danger'
          />
          <SummaryCard
            title='Upcoming Deadlines'
            value="3<span class='ml-2 text-base font-normal text-gray-500'>filings</span>"
            description='Count of upcoming tax reporting/payment deadlines.'
            icon={<CalendarCheck />}
            colorClass='bg-warning-light text-warning dark:bg-warning dark:text-warning-light'
            buttonText='View All'
            buttonClass='rounded-lg border border-warning bg-warning-light/30 px-2 py-1 text-warning transition hover:bg-warning hover:text-white dark:bg-warning/30 dark:hover:bg-warning'
          />
        </div>

        {/* Charts Row */}
        <div className='mb-6 grid gap-6 xl:grid-cols-3'>
          <TaxRevenueChartComponent theme={theme} isMounted={isMounted} />
          <TaxDistributionChartComponent theme={theme} isMounted={isMounted} />
        </div>

        {/* Widgets Row */}
        <div className='mb-6 grid gap-6 lg:grid-cols-3'>
          <ActivityFeed items={activityItems} />
          <ComplianceStatus items={complianceItems} />
          <QuickActions />
        </div>

        {/* Charts & Tables Row */}
        <div className='mb-6 grid gap-6 lg:grid-cols-3'>
          <TopTaxpayersChartComponent theme={theme} isMounted={isMounted} />
          <FilingStatus data={filingStatusData} isRtl={theme.isRtl} />
        </div>

        {/* Documents & Alerts Row */}
        <div className='grid gap-6 lg:grid-cols-2'>
          <TaxDocuments documents={taxDocuments} />
          <RemindersAlerts items={reminderItems} />
        </div>
      </div>
    </div>
  );
};

export default ComponentsDashboardTaxation;
