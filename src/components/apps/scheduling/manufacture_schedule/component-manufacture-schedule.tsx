'use client';

import Calendar from '@/components/apps/scheduling/manufacture_schedule/_components/calendar';

const ComponentManufactureSchedule = () => {
  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        <Calendar />
      </div>
    </div>
  );
};

export default ComponentManufactureSchedule;
