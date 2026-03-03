import { useState } from 'react';

import { useDeleteTrainingEnrollment } from '@/hooks/hrm/training_enrollment/useDeleteTrainingEnrollment';
import { useGetTrainingEnrollments } from '@/hooks/hrm/training_enrollment/useGetTrainingEnrollments';

import { TrainingEnrollmentProperty } from '@/helpers/utils/hrm/training_enrollment';

interface TrainingEnrollmentTableProps {
  data: TrainingEnrollmentProperty[];
  trainingPkid: number | string;
}

const TrainingEnrollmentTable = ({
  data,
  trainingPkid,
}: TrainingEnrollmentTableProps) => {
  const { isLoading, refetch } = useGetTrainingEnrollments(trainingPkid);
  const { mutateAsync: deleteEnrollment } = useDeleteTrainingEnrollment();
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (pkid: number) => {
    setDeletingId(pkid);
    try {
      await deleteEnrollment(pkid);
      refetch();
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className='overflow-x-auto'>
      <table className='min-w-full divide-y divide-gray-200'>
        <thead>
          <tr>
            <th className='px-4 py-2'>Employee Name</th>
            <th className='px-4 py-2'>Status</th>
            <th className='px-4 py-2'>Score</th>
            <th className='px-4 py-2'>Certificate</th>
            <th className='px-4 py-2'>Remarks</th>
            <th className='px-4 py-2'>Action</th>
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            <tr>
              <td colSpan={6} className='py-4 text-center'>
                Loading...
              </td>
            </tr>
          ) : data && data.length > 0 ? (
            data.map((enrollment: TrainingEnrollmentProperty) => (
              <tr key={enrollment.pkid} className='border-b'>
                <td className='px-4 py-2'>{enrollment.employee_pkid || '-'}</td>
                <td className='px-4 py-2'>{enrollment.status || '-'}</td>
                <td className='px-4 py-2'>{enrollment.score ?? '-'}</td>
                <td className='px-4 py-2'>
                  {enrollment.certificate_url ? (
                    <a
                      href={enrollment.certificate_url}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='text-blue-600 underline'
                    >
                      View
                    </a>
                  ) : (
                    '-'
                  )}
                </td>
                <td className='px-4 py-2'>{enrollment.remarks || '-'}</td>
                <td className='px-4 py-2'>
                  <button
                    className='btn btn-danger btn-xs'
                    onClick={() => handleDelete(Number(enrollment.pkid))}
                    disabled={deletingId === enrollment.pkid}
                  >
                    {deletingId === enrollment.pkid ? 'Deleting...' : 'Delete'}
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={6} className='py-4 text-center'>
                No enrollments found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TrainingEnrollmentTable;
