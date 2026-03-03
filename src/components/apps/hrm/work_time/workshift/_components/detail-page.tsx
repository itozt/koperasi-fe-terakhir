import React from 'react';

import { WorkShiftProperty } from '@/helpers/utils/hrm/workshift';

interface WorkShiftDetailProps {
  data: WorkShiftProperty | undefined;
}

const WorkShiftDetail = ({ data }: WorkShiftDetailProps) => {
  if (!data) return null;

  const formatWorkingDays = (days: number[] | null) => {
    if (!days || days.length === 0) return '-';
    const dayNames = [
      '',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ];
    return days.map(day => dayNames[day]).join(', ');
  };

  return (
    <div className='panel border-white-light h-full gap-5 space-y-5 px-5'>
      <div className='space-y-5 pt-5'>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
          <div>
            <label>Code</label>
            <input className='form-input' value={data.code || ''} disabled />
          </div>
          <div>
            <label>Work Shift Name</label>
            <input className='form-input' value={data.name || ''} disabled />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
          <div>
            <label>Shift Type</label>
            <input
              className='form-input'
              value={data.shift_type || ''}
              disabled
            />
          </div>
          <div>
            <label>Status</label>
            <input className='form-input' value={data.status || ''} disabled />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
          <div>
            <label>Start Time</label>
            <input
              className='form-input'
              value={data.start_time || ''}
              disabled
            />
          </div>
          <div>
            <label>End Time</label>
            <input
              className='form-input'
              value={data.end_time || ''}
              disabled
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
          <div>
            <label>Break Start Time</label>
            <input
              className='form-input'
              value={data.break_start || '-'}
              disabled
            />
          </div>
          <div>
            <label>Break End Time</label>
            <input
              className='form-input'
              value={data.break_end || '-'}
              disabled
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
          <div>
            <label>Working Hours</label>
            <input
              className='form-input'
              value={data.working_hours || ''}
              disabled
            />
          </div>
          <div>
            <label>Spans Next Day</label>
            <input
              className='form-input'
              value={data.is_next_day ? 'Yes' : 'No'}
              disabled
            />
          </div>
        </div>

        <div>
          <label>Working Days</label>
          <input
            className='form-input'
            value={formatWorkingDays(data.working_days)}
            disabled
          />
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
          <div>
            <label>Grace Period In (minutes)</label>
            <input
              className='form-input'
              value={data.grace_period_in || '-'}
              disabled
            />
          </div>
          <div>
            <label>Grace Period Out (minutes)</label>
            <input
              className='form-input'
              value={data.grace_period_out || '-'}
              disabled
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
          <div>
            <label>Overtime Before</label>
            <input
              className='form-input'
              value={data.overtime_before || '-'}
              disabled
            />
          </div>
          <div>
            <label>Overtime After</label>
            <input
              className='form-input'
              value={data.overtime_after || '-'}
              disabled
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
          <div>
            <label>Department</label>
            <input
              className='form-input'
              value={data.department_pkid || '-'}
              disabled
            />
          </div>
          <div>
            <label>Position</label>
            <input
              className='form-input'
              value={data.position_pkid || '-'}
              disabled
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
          <div>
            <label>Effective Date</label>
            <input
              className='form-input'
              value={data.effective_date || ''}
              disabled
            />
          </div>
          <div>
            <label>End Date</label>
            <input
              className='form-input'
              value={data.end_date || '-'}
              disabled
            />
          </div>
        </div>

        <div>
          <label>Description</label>
          <textarea
            className='form-textarea'
            value={data.description || '-'}
            disabled
            rows={3}
          />
        </div>

        <div>
          <label>Notes</label>
          <textarea
            className='form-textarea'
            value={data.notes || '-'}
            disabled
            rows={2}
          />
        </div>

        {/* Audit fields */}
        <div className='border-t pt-5'>
          <h6 className='text-lg font-semibold mb-3'>Audit Information</h6>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
            <div>
              <label>Created By</label>
              <input
                className='form-input'
                value={data.created_by || '-'}
                disabled
              />
            </div>
            <div>
              <label>Created Date</label>
              <input
                className='form-input'
                value={
                  data.created_date
                    ? new Date(data.created_date).toLocaleString()
                    : '-'
                }
                disabled
              />
            </div>
          </div>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-5 mt-3'>
            <div>
              <label>Updated By</label>
              <input
                className='form-input'
                value={data.updated_by || '-'}
                disabled
              />
            </div>
            <div>
              <label>Updated Date</label>
              <input
                className='form-input'
                value={
                  data.updated_date
                    ? new Date(data.updated_date).toLocaleString()
                    : '-'
                }
                disabled
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkShiftDetail;
