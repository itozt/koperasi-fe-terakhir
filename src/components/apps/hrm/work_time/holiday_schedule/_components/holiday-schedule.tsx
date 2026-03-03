import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import FullCalendar from '@fullcalendar/react';
import { Calendar as IconCalendar, Trash as IconTrash } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import Swal from 'sweetalert2';

import '@/styles/fullcalendar.css';

import { useCreateHolidaySchedule } from '@/hooks/hrm/holiday_schedule/useCreateHolidaySchedule';
import { useDeleteHolidaySchedule } from '@/hooks/hrm/holiday_schedule/useDeleteHolidaySchedule';
import { useGetAllHolidaySchedule } from '@/hooks/hrm/holiday_schedule/useGetAllHolidaySchedule';

const HolidaySchedule: React.FC = () => {
  const [holidayStatus, setHolidayStatus] = useState<{
    [key: string]: boolean;
  }>({});
  const { data: holidays, refetch } = useGetAllHolidaySchedule();
  const createHolidayMutation = useCreateHolidaySchedule();
  const deleteHolidayMutation = useDeleteHolidaySchedule();
  const calendarRef = useRef<FullCalendar | null>(null);

  type Holiday = {
    date: string;
    pkid: number;
    holiday_name: string;
  };

  useEffect(() => {
    if (holidays) {
      const initialStatus: { [key: string]: boolean } = {};
      holidays?.data.forEach(
        (holiday: { date: string; pkid: number; holiday_name: string }) => {
          const formattedDate = holiday.date.split('T')[0];
          initialStatus[formattedDate] = true;
        },
      );
      setHolidayStatus(initialStatus);
    }
  }, [holidays]);

  // Statistics
  const totalHolidays = holidays?.data?.length || 0;
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const currentMonthHolidays =
    holidays?.data?.filter((holiday: Holiday) => {
      const holidayDate = new Date(holiday.date);
      return (
        holidayDate.getMonth() === currentMonth &&
        holidayDate.getFullYear() === currentYear
      );
    })?.length || 0;

  const upcomingHolidays =
    holidays?.data?.filter((holiday: Holiday) => {
      const holidayDate = new Date(holiday.date);
      const today = new Date();
      return holidayDate > today;
    })?.length || 0;

  const events = Array.isArray(holidays?.data)
    ? (holidays.data as Holiday[]).map(holiday => ({
        title: holiday.holiday_name || 'Holiday',
        start: holiday.date.split('T')[0],
        allDay: true,
        backgroundColor: '#3b82f6',
        borderColor: '#1d4ed8',
        textColor: '#ffffff',
        extendedProps: { pkid: holiday.pkid },
      }))
    : [];

  // Handle date click
  const handleDateClick = async (arg: { dateStr: string }) => {
    const formattedDate = arg.dateStr;
    const isHoliday = !!holidayStatus[formattedDate];
    const holidayEvent = Array.isArray(holidays?.data)
      ? (holidays.data as Holiday[]).find(
          h => h.date.split('T')[0] === formattedDate,
        )
      : undefined;

    if (isHoliday && holidayEvent) {
      // Show holiday details with option to delete
      const result = await Swal.fire({
        title: 'Holiday Details',
        html: `
          <div class="text-left">
            <p class="text-lg font-semibold mb-2">${holidayEvent.holiday_name}</p>
            <p class="text-gray-600">${formattedDate}</p>
          </div>
        `,
        icon: 'info',
        showCancelButton: true,
        confirmButtonText: 'Delete Holiday',
        confirmButtonColor: '#dc2626',
        cancelButtonText: 'Close',
        cancelButtonColor: '#6b7280',
      });

      if (result.isConfirmed) {
        await handleDeleteHoliday(holidayEvent.pkid);
      }
    } else {
      // Add new holiday
      const result = await Swal.fire({
        title: 'Add Holiday',
        html: `
          <div class="text-left">
            <p class="mb-3"><strong>Date:</strong> ${formattedDate}</p>
            <input id="holiday-name" class="swal2-input" placeholder="Enter holiday name..." />
          </div>
        `,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Add Holiday',
        confirmButtonColor: '#3b82f6',
        cancelButtonText: 'Cancel',
        preConfirm: () => {
          const holidayName = (
            document.getElementById('holiday-name') as HTMLInputElement
          )?.value;
          if (!holidayName?.trim()) {
            Swal.showValidationMessage('Please enter a holiday name');
            return false;
          }
          return holidayName.trim();
        },
      });

      if (result.isConfirmed && result.value) {
        await handleAddHoliday(formattedDate, result.value);
      }
    }
  };

  const handleAddHoliday = async (date: string, name: string) => {
    try {
      await createHolidayMutation.mutateAsync({ date });
      await refetch();
      Swal.fire('Success!', `${name} has been added to ${date}`, 'success');
    } catch {
      Swal.fire('Error', 'Failed to add holiday', 'error');
    }
  };

  const handleDeleteHoliday = async (pkid: number) => {
    try {
      await deleteHolidayMutation.mutateAsync(pkid);
      await refetch();
      Swal.fire('Success!', 'Holiday deleted successfully', 'success');
    } catch {
      Swal.fire('Error', 'Failed to delete holiday', 'error');
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex items-center space-x-3'>
        <div className='flex items-center justify-center w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg'>
          <IconCalendar className='w-5 h-5 text-blue-600 dark:text-blue-400' />
        </div>
        <div>
          <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
            Holiday Schedule
          </h1>
          <p className='text-sm text-gray-600 dark:text-gray-400'>
            Manage company holidays and special dates
          </p>
        </div>
      </div>

      {/* Statistics Dashboard */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
        <div className='bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800'>
          <div className='text-center'>
            <div className='text-2xl font-bold text-blue-600 dark:text-blue-400'>
              {totalHolidays}
            </div>
            <div className='text-sm text-blue-600 dark:text-blue-400'>
              Total Holidays
            </div>
          </div>
        </div>

        <div className='bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800'>
          <div className='text-center'>
            <div className='text-2xl font-bold text-green-600 dark:text-green-400'>
              {currentMonthHolidays}
            </div>
            <div className='text-sm text-green-600 dark:text-green-400'>
              This Month
            </div>
          </div>
        </div>

        <div className='bg-gradient-to-r from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20 p-4 rounded-lg border border-purple-200 dark:border-purple-800'>
          <div className='text-center'>
            <div className='text-2xl font-bold text-purple-600 dark:text-purple-400'>
              {upcomingHolidays}
            </div>
            <div className='text-sm text-purple-600 dark:text-purple-400'>
              Upcoming
            </div>
          </div>
        </div>
      </div>

      {/* Calendar Section */}
      <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'>
        <div className='p-6 border-b border-gray-200 dark:border-gray-700'>
          <div className='flex items-center justify-between'>
            <h2 className='text-lg font-semibold text-gray-900 dark:text-white'>
              Calendar View
            </h2>
            <div className='text-sm text-gray-600 dark:text-gray-400'>
              Click on any date to add or manage holidays
            </div>
          </div>
        </div>

        <div className='p-6'>
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, interactionPlugin]}
            initialView='dayGridMonth'
            events={events}
            dateClick={handleDateClick}
            height={600}
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,dayGridWeek',
            }}
            eventDisplay='block'
            dayMaxEvents={3}
            moreLinkClick='popover'
          />
        </div>
      </div>

      {/* Holiday List */}
      {holidays?.data && holidays.data.length > 0 && (
        <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'>
          <div className='p-6 border-b border-gray-200 dark:border-gray-700'>
            <h2 className='text-lg font-semibold text-gray-900 dark:text-white'>
              Holiday List ({holidays.data.length})
            </h2>
          </div>
          <div className='divide-y divide-gray-200 dark:divide-gray-700 max-h-80 overflow-y-auto'>
            {holidays.data
              .sort(
                (a: Holiday, b: Holiday) =>
                  new Date(a.date).getTime() - new Date(b.date).getTime(),
              )
              .map((holiday: Holiday) => (
                <div
                  key={holiday.pkid}
                  className='p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors'
                >
                  <div className='flex items-center space-x-3'>
                    <div className='flex items-center justify-center w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full'>
                      <IconCalendar className='w-4 h-4 text-blue-600 dark:text-blue-400' />
                    </div>
                    <div>
                      <h3 className='font-medium text-gray-900 dark:text-white'>
                        {holiday.holiday_name}
                      </h3>
                      <p className='text-sm text-gray-600 dark:text-gray-400'>
                        {formatDate(holiday.date)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteHoliday(holiday.pkid)}
                    className='p-2 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors'
                    title='Delete Holiday'
                  >
                    <IconTrash className='w-4 h-4' />
                  </button>
                </div>
              ))}
          </div>
        </div>
      )}

      <style jsx global>{`
        .fc-event {
          font-weight: 500;
          border-radius: 4px;
          font-size: 0.875rem;
        }
        .fc-daygrid-day.fc-day-today {
          background: #eff6ff !important;
        }
        .fc-daygrid-day:hover {
          background: #f8fafc !important;
          cursor: pointer;
        }
        .fc-event:hover {
          filter: brightness(0.9);
        }
        .fc-toolbar-title {
          font-size: 1.5rem !important;
          font-weight: 600 !important;
        }
        .fc-button {
          background: #3b82f6 !important;
          border-color: #3b82f6 !important;
          font-weight: 500 !important;
        }
        .fc-button:hover {
          background: #2563eb !important;
          border-color: #2563eb !important;
        }
        .fc-button:focus {
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.5) !important;
        }
      `}</style>
    </div>
  );
};

export default HolidaySchedule;
