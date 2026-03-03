import React from 'react';

import { PerformanceAttributes } from '@/helpers/utils/hrm/performance';

interface PerformanceDetailProps {
  data: PerformanceAttributes | undefined;
}

const PerformanceDetail = ({ data }: PerformanceDetailProps) => {
  if (!data) return null;

  return (
    <div className='panel border-white-light h-full gap-5 space-y-5 px-5'>
      <div className='space-y-5 pt-5'>
        <div>
          <label>Performance ID</label>
          <input className='form-input' value={data.pkid} disabled />
        </div>
        <div>
          <label>Employee</label>
          <input className='form-input' value={data.employee_pkid} disabled />
        </div>
        <div>
          <label>Review Period Start</label>
          <input
            className='form-input'
            value={
              data.review_period_start
                ? new Date(data.review_period_start).toLocaleDateString()
                : ''
            }
            disabled
          />
        </div>
        <div>
          <label>Review Period End</label>
          <input
            className='form-input'
            value={
              data.review_period_end
                ? new Date(data.review_period_end).toLocaleDateString()
                : ''
            }
            disabled
          />
        </div>
        <div>
          <label>Review Date</label>
          <input
            className='form-input'
            value={
              data.review_date
                ? new Date(data.review_date).toLocaleDateString()
                : ''
            }
            disabled
          />
        </div>
        <div>
          <label>Reviewer</label>
          <input className='form-input' value={data.reviewer_pkid} disabled />
        </div>
        <div>
          <label>Score</label>
          <input className='form-input' value={data.score ?? ''} disabled />
        </div>
        <div>
          <label>Rating</label>
          <input className='form-input' value={data.rating ?? ''} disabled />
        </div>
        <div>
          <label>Goals Met</label>
          <input className='form-input' value={data.goals_met ?? ''} disabled />
        </div>
        <div>
          <label>Goals Total</label>
          <input
            className='form-input'
            value={data.goals_total ?? ''}
            disabled
          />
        </div>
        <div>
          <label>Strength Notes</label>
          <textarea
            className='form-input'
            value={data.strength_notes || ''}
            disabled
          />
        </div>
        <div>
          <label>Improvement Notes</label>
          <textarea
            className='form-input'
            value={data.improvement_notes || ''}
            disabled
          />
        </div>
        <div>
          <label>Remarks</label>
          <textarea
            className='form-input'
            value={data.remarks || ''}
            disabled
          />
        </div>
      </div>
    </div>
  );
};

export default PerformanceDetail;
