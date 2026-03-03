import React from 'react';

interface LeaveRequestDetailProps {
  data: {
    pkid?: string | number;
    employee?: {
      fullname?: string;
    };
    leave_type?: string;
    start_date?: string;
    end_date?: string;
    reason?: string;
    status?: string;
  } | null;
}

const LeaveRequestDetail = ({ data }: LeaveRequestDetailProps) => {
  if (!data) return null;
  return (
    <div className='panel border-white-light h-full gap-5 space-y-5 px-5'>
      <div className='space-y-5 pt-5'>
        <div>
          <label>Leave Request ID</label>
          <input className='form-input' value={data.pkid || ''} disabled />
        </div>
        <div>
          <label>Employee</label>
          <input
            className='form-input'
            value={data.employee?.fullname || ''}
            disabled
          />
        </div>
        <div>
          <label>Leave Type</label>
          <input
            className='form-input'
            value={data.leave_type || ''}
            disabled
          />
        </div>
        <div>
          <label>Start Date</label>
          <input
            className='form-input'
            value={data.start_date || ''}
            disabled
          />
        </div>
        <div>
          <label>End Date</label>
          <input className='form-input' value={data.end_date || ''} disabled />
        </div>
        <div>
          <label>Reason</label>
          <textarea className='form-input' value={data.reason || ''} disabled />
        </div>
        <div>
          <label>Status</label>
          <input className='form-input' value={data.status || ''} disabled />
        </div>
      </div>
    </div>
  );
};

export default LeaveRequestDetail;
