'use client';

import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';
import { Calendar as IconCalendar, Plus as IconPlus } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { useDeleteSchedule } from '@/hooks/scheduling/manufacture_scheduling/useDeleteSchedule';
import { useGetAllSchedule } from '@/hooks/scheduling/manufacture_scheduling/useGetAllSchedule';

import { ScheduleProperty } from '@/helpers/utils/scheduling/schedule';

import ScheduleForm from './schedule-form';
import WeeklyScheduleForm from './weekly-schedule-form';

interface Event {
  id: number;
  title: string;
  start: string;
  end: string;
  className: string;
  description: string;
  color: string;
}

const ComponentsAppsCalendar = () => {
  const { data: listEvents, isLoading } = useGetAllSchedule();
  const deleteMutation = useDeleteSchedule();
  const [events, setEvents] = useState<Event[]>([]);
  const [isScheduleFormOpen, setIsScheduleFormOpen] = useState(false);
  const [isWeeklyFormOpen, setIsWeeklyFormOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] =
    useState<ScheduleProperty | null>(null);
  const [defaultStartDate, setDefaultStartDate] = useState<string>('');
  const [defaultEndDate, setDefaultEndDate] = useState<string>('');

  useEffect(() => {
    if (!isLoading && listEvents && Array.isArray(listEvents)) {
      setEvents(listEvents);
    }
  }, [listEvents, isLoading]);
  const dateFormat = (dt: Date | string): string => {
    if (typeof dt === 'string') {
      dt = new Date(dt);
    }
    const month =
      dt.getMonth() + 1 < 10 ? '0' + (dt.getMonth() + 1) : dt.getMonth() + 1;
    const date = dt.getDate() < 10 ? '0' + dt.getDate() : dt.getDate();
    const hours = dt.getHours() < 10 ? '0' + dt.getHours() : dt.getHours();
    const mins = dt.getMinutes() < 10 ? '0' + dt.getMinutes() : dt.getMinutes();
    return (
      dt.getFullYear() + '-' + month + '-' + date + 'T' + hours + ':' + mins
    );
  };

  // Open schedule form for creating new schedule
  const handleCreateSchedule = (startDate?: string, endDate?: string) => {
    setSelectedSchedule(null);
    setDefaultStartDate(startDate || '');
    setDefaultEndDate(endDate || startDate || '');
    setIsScheduleFormOpen(true);
  };

  const handleEditSchedule = (scheduleId: string) => {
    const schedule = events.find(event => event.id.toString() === scheduleId);
    if (schedule) {
      const scheduleData: ScheduleProperty = {
        pkid: schedule.id,
        start_date: schedule.start,
        end_date: schedule.end,
        job_order_detail_pkid: schedule.id,
        operation_name: schedule.title,
        color: schedule.color,
        machine_pkid: null,
      };
      setSelectedSchedule(scheduleData);
      setDefaultStartDate('');
      setDefaultEndDate('');
      setIsScheduleFormOpen(true);
    }
  };

  // Handle schedule deletion
  const handleDeleteSchedule = async (scheduleId: string) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'This action cannot be undone!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!',
    });

    if (result.isConfirmed) {
      try {
        await deleteMutation.mutateAsync(parseInt(scheduleId));
        Swal.fire('Deleted!', 'Schedule has been deleted.', 'success');
      } catch {
        Swal.fire('Error!', 'Failed to delete schedule.', 'error');
      }
    }
  };

  // Handle date selection for creating new schedule
  const handleDateSelect = (selectInfo: { start: Date; end: Date }) => {
    const startDate = dateFormat(selectInfo.start);
    const endDate = dateFormat(selectInfo.end);
    handleCreateSchedule(startDate, endDate);
  };

  const getFullCalendarEvents = (events: Event[]) => {
    return events.map(event => ({
      ...event,
      id: event.id.toString(),
      title: event.title,
      className: `bg-primary`,
      backgroundColor: event.color,
      borderColor: event.color,
    }));
  };

  return (
    <div>
      <div className='panel mb-5'>
        <div className='mb-4 flex flex-col items-center justify-center sm:flex-row sm:justify-between'>
          <div className='mb-4 sm:mb-0'>
            <div className='text-center text-lg font-semibold ltr:sm:text-left rtl:sm:text-right'>
              Manufacturing Schedule
            </div>
            <div className='mt-2 flex flex-wrap items-center justify-center sm:justify-start'>
              <div className='flex items-center ltr:mr-4 rtl:ml-4'>
                <div className='bg-primary h-2.5 w-2.5 rounded-sm ltr:mr-2 rtl:ml-2'></div>
                <div>Production</div>
              </div>
              <div className='flex items-center ltr:mr-4 rtl:ml-4'>
                <div className='bg-success h-2.5 w-2.5 rounded-sm ltr:mr-2 rtl:ml-2'></div>
                <div>Completed</div>
              </div>
              <div className='flex items-center ltr:mr-4 rtl:ml-4'>
                <div className='bg-warning h-2.5 w-2.5 rounded-sm ltr:mr-2 rtl:ml-2'></div>
                <div>In Progress</div>
              </div>
              <div className='flex items-center'>
                <div className='bg-danger h-2.5 w-2.5 rounded-sm ltr:mr-2 rtl:ml-2'></div>{' '}
                <div>Urgent</div>
              </div>
            </div>
          </div>
          <div className='flex gap-2'>
            <button
              type='button'
              className='btn btn-primary'
              onClick={() => handleCreateSchedule()}
            >
              <IconPlus className='ltr:mr-2 rtl:ml-2' />
              Create Schedule
            </button>
            <button
              type='button'
              className='btn btn-success'
              onClick={() => setIsWeeklyFormOpen(true)}
            >
              <IconCalendar className='ltr:mr-2 rtl:ml-2' />
              Generate Weekly
            </button>
          </div>
        </div>
        <div className='calendar-wrapper'>
          <FullCalendar
            plugins={[
              dayGridPlugin,
              timeGridPlugin,
              interactionPlugin,
              listPlugin,
            ]}
            initialView='dayGridMonth'
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek',
            }}
            editable={true}
            dayMaxEvents={true}
            selectable={true}
            droppable={true}
            eventClick={clickInfo => {
              // Show options for edit/delete
              Swal.fire({
                title: clickInfo.event.title,
                text:
                  clickInfo.event.extendedProps.description || 'No description',
                icon: 'info',
                showCancelButton: true,
                showDenyButton: true,
                confirmButtonText: 'Edit',
                denyButtonText: 'Delete',
                cancelButtonText: 'Close',
                confirmButtonColor: '#3085d6',
                denyButtonColor: '#d33',
              }).then(result => {
                if (result.isConfirmed) {
                  handleEditSchedule(clickInfo.event.id);
                } else if (result.isDenied) {
                  handleDeleteSchedule(clickInfo.event.id);
                }
              });
            }}
            select={handleDateSelect}
            events={getFullCalendarEvents(events)}
          />
        </div>
      </div>{' '}
      {/* Schedule Form Modal */}
      <ScheduleForm
        isOpen={isScheduleFormOpen}
        onClose={() => setIsScheduleFormOpen(false)}
        initialData={selectedSchedule}
        defaultStartDate={defaultStartDate}
        defaultEndDate={defaultEndDate}
      />
      {/* Weekly Schedule Form Modal */}
      <WeeklyScheduleForm
        isOpen={isWeeklyFormOpen}
        onClose={() => setIsWeeklyFormOpen(false)}
        onSuccess={() => {
          setIsWeeklyFormOpen(false);
          // Calendar will auto-refresh via react-query
        }}
      />
    </div>
  );
};

export default ComponentsAppsCalendar;
