import React, { useEffect, useState } from 'react';

import { useGetTodaysPresenceWhiteData } from '@/hooks/hrm/presence_white/useGetAllPresenceWhiteData';
import {
  useClockInPresence,
  useClockOutPresence,
  useCreateTodaysShiftPresence,
} from '@/hooks/hrm/presence_white/usePresenceWhiteApi';

import {
  AllPresenceData,
  CreatePresenceResult,
  PresenceRowData,
} from '@/helpers/utils/hrm/presence_white';

const PresenceWhiteTables: React.FC = () => {
  const { mutateAsync: createTodaysPresence, isPending: isCreating } =
    useCreateTodaysShiftPresence();
  const { mutateAsync: getAllPresenceWhiteData } =
    useGetTodaysPresenceWhiteData();
  const { mutateAsync: clockIn } = useClockInPresence();
  const { mutateAsync: clockOut } = useClockOutPresence();
  const [createResult, setCreateResult] = useState<CreatePresenceResult | null>(
    null,
  );
  const [allPresenceData, setAllPresenceData] =
    useState<AllPresenceData | null>(null);
  const [isFetching, setIsFetching] = useState<boolean>(false);

  const fetchPresenceData = async () => {
    setIsFetching(true);
    try {
      const response = await getAllPresenceWhiteData();
      // Extract the data from the API response structure
      setAllPresenceData(response.data);
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchPresenceData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreatePresence = async () => {
    const result = await createTodaysPresence();
    setCreateResult(result);
    fetchPresenceData();
  };

  const handleClockIn = async (pkid: number) => {
    await clockIn(pkid);
    fetchPresenceData();
  };
  const handleClockOut = async (pkid: number) => {
    await clockOut(pkid);
    fetchPresenceData();
  };

  return (
    <div className='active pt-5'>
      <button
        className='btn btn-primary mb-4'
        onClick={handleCreatePresence}
        disabled={isCreating}
      >
        {isCreating ? 'Creating...' : "Create Today's Presence"}
      </button>
      {createResult && (
        <div className='mb-4'>
          <div>Created: {createResult.created}</div>
          <div>Skipped: {createResult.skipped}</div>
          {createResult.holiday && (
            <div className='text-yellow-600'>
              Today is a holiday ({createResult.holidayType || 'N/A'})
            </div>
          )}
        </div>
      )}
      <div className='overflow-x-auto'>
        <table className='min-w-full divide-y divide-gray-200'>
          <thead>
            <tr>
              <th className='px-4 py-2'>Employee</th>
              <th className='px-4 py-2'>Presence Date</th>
              <th className='px-4 py-2'>Shift Time</th>
              <th className='px-4 py-2'>Schedule In</th>
              <th className='px-4 py-2'>Schedule Out</th>
              <th className='px-4 py-2'>Actual In</th>
              <th className='px-4 py-2'>Actual Out</th>
              <th className='px-4 py-2'>Status</th>
              <th className='px-4 py-2'>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isFetching ? (
              <tr>
                <td colSpan={9} className='text-center py-4'>
                  Loading...
                </td>
              </tr>
            ) : Array.isArray(allPresenceData?.presences) &&
              allPresenceData.presences.length > 0 ? (
              allPresenceData.presences.map((row: PresenceRowData) => (
                <tr key={row.pkid}>
                  <td className='px-4 py-2'>
                    {row.employee.name} ({row.employee.employee_code})
                  </td>
                  <td className='px-4 py-2'>
                    {new Date(row.presence_date).toLocaleDateString()}
                  </td>
                  <td className='px-4 py-2'>
                    {row.work_shift.start_time} - {row.work_shift.end_time}
                  </td>
                  <td className='px-4 py-2'>
                    {new Date(row.schedule_in).toLocaleTimeString()}
                  </td>
                  <td className='px-4 py-2'>
                    {new Date(row.schedule_out).toLocaleTimeString()}
                  </td>
                  <td className='px-4 py-2'>
                    {row.actual_in
                      ? new Date(row.actual_in).toLocaleTimeString()
                      : '-'}
                  </td>
                  <td className='px-4 py-2'>
                    {row.actual_out
                      ? new Date(row.actual_out).toLocaleTimeString()
                      : '-'}
                  </td>
                  <td className='px-4 py-2'>
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        row.status === 'PENDING'
                          ? 'bg-yellow-100 text-yellow-800'
                          : row.status === 'APPROVED'
                            ? 'bg-green-100 text-green-800'
                            : row.status === 'REJECTED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className='px-4 py-2'>
                    {!row.actual_in && (
                      <button
                        className='btn btn-success mr-2'
                        onClick={() => handleClockIn(row.pkid)}
                      >
                        Clock In
                      </button>
                    )}
                    {row.actual_in && !row.actual_out && (
                      <button
                        className='btn btn-warning'
                        onClick={() => handleClockOut(row.pkid)}
                      >
                        Clock Out
                      </button>
                    )}
                    {row.actual_in && row.actual_out && (
                      <span className='text-green-600 font-medium'>
                        Completed
                      </span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className='text-center py-4'>
                  No presence records for today.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PresenceWhiteTables;
