import React from 'react';
import Swal from 'sweetalert2';

import { useGetAllRecruitedEmployee } from '@/hooks/hrm/recruitment_request/useGetAllRecruitedEmployee';
import { useUpdateRecruitmentStatus } from '@/hooks/hrm/recruitment_request/useUpdateRecruitmentStatus';

import { RecruitmentRequestProperty } from '@/helpers/utils/hrm/recruitment_request';

interface IRecruitmentRequestDetail {
  data: RecruitmentRequestProperty;
}

interface Employee {
  pkid: number;
  fullname: string;
}

const RecruitmentRequestDetailComponent = ({
  data,
}: IRecruitmentRequestDetail) => {
  const position = data.position || data.Position;
  const {
    data: employees,
    isLoading,
    error,
  } = useGetAllRecruitedEmployee(data.pkid ?? '');
  // Defensive: handle API response that wraps array in a 'data' property
  let recruitedEmployees: Employee[] = [];
  let isNotFound = false;
  if (Array.isArray(employees)) {
    recruitedEmployees = employees;
  } else if (
    employees &&
    typeof employees === 'object' &&
    Array.isArray((employees as { data?: Employee[] }).data)
  ) {
    recruitedEmployees = (employees as { data: Employee[] }).data;
  }
  if (
    error &&
    typeof error === 'object' &&
    'response' in error &&
    (error as { response?: { status?: number } }).response?.status === 404
  ) {
    isNotFound = true;
  }
  if (isNotFound) {
    recruitedEmployees = [];
  }

  const [status, setStatus] = React.useState<string>(data.status);
  const [isApproving, setIsApproving] = React.useState(false);
  const [isStarting, setIsStarting] = React.useState(false);
  const [isCompleting, setIsCompleting] = React.useState(false);
  const updateRecruitmentStatusMutation = useUpdateRecruitmentStatus();

  const handleApprove = async () => {
    setIsApproving(true);
    try {
      await updateRecruitmentStatusMutation.mutateAsync({
        id: data.pkid ?? '',
        status: 'APPROVED',
      });
      setStatus('APPROVED');
      Swal.fire('Success', 'Recruitment request approved!', 'success');
    } catch (err) {
      let message = 'Failed to approve';
      if (err && typeof err === 'object' && err !== null) {
        const maybeAxios = err as {
          response?: { data?: { message?: string } };
        };
        if (maybeAxios.response?.data?.message) {
          message = maybeAxios.response.data.message;
        }
      }
      Swal.fire('Error', message, 'error');
    } finally {
      setIsApproving(false);
    }
  };

  const handleStart = async () => {
    setIsStarting(true);
    try {
      await updateRecruitmentStatusMutation.mutateAsync({
        id: data.pkid ?? '',
        status: 'IN_PROGRESS',
      });
      setStatus('IN_PROGRESS');
      Swal.fire('Success', 'Recruitment process started!', 'success');
    } catch (err) {
      let message = 'Failed to start process';
      if (err && typeof err === 'object' && err !== null) {
        const maybeAxios = err as {
          response?: { data?: { message?: string } };
        };
        if (maybeAxios.response?.data?.message) {
          message = maybeAxios.response.data.message;
        }
      }
      Swal.fire('Error', message, 'error');
    } finally {
      setIsStarting(false);
    }
  };

  const handleComplete = async () => {
    setIsCompleting(true);
    try {
      await updateRecruitmentStatusMutation.mutateAsync({
        id: data.pkid ?? '',
        status: 'COMPLETED',
      });
      setStatus('COMPLETED');
      Swal.fire('Success', 'Recruitment request completed!', 'success');
    } catch (err) {
      let message = 'Failed to complete';
      if (err && typeof err === 'object' && err !== null) {
        const maybeAxios = err as {
          response?: { data?: { message?: string } };
        };
        if (maybeAxios.response?.data?.message) {
          message = maybeAxios.response.data.message;
        }
      }
      Swal.fire('Error', message, 'error');
    } finally {
      setIsCompleting(false);
    }
  };

  return (
    <div className='space-y-8'>
      {/* Top: Recruitment Request Details */}
      <div className='rounded border bg-white p-6 shadow'>
        <h2 className='mb-4 text-lg font-bold'>Recruitment Request Details</h2>
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
          <div>
            <strong>ID:</strong> {data.pkid}
          </div>
          <div>
            <strong>Code:</strong> {data.code}
          </div>
          <div>
            <strong>Position:</strong> {position?.name || '-'}
          </div>
          <div>
            <strong>Description:</strong> {position?.description || '-'}
          </div>
          <div>
            <strong>Status:</strong> {status}
          </div>
          <div>
            <strong>Headcount Needed:</strong> {data.headcount_needed}
          </div>
          <div>
            <strong>Filled Count:</strong> {data.filled_count}
          </div>
          {/* Show all details if draft, else show limited */}
          {status === 'DRAFT' && (
            <>
              <div>
                <strong>Request Type:</strong> {data.request_type}
              </div>
              <div>
                <strong>Employment Type:</strong> {data.employment_type}
              </div>
              <div>
                <strong>Priority Level:</strong> {data.priority_level}
              </div>
              <div>
                <strong>Expected Start Date:</strong> {data.expected_start_date}
              </div>
              <div>
                <strong>Qualifications:</strong> {data.qualifications}
              </div>
              <div>
                <strong>Responsibilities:</strong> {data.responsibilities}
              </div>
              <div>
                <strong>Requirements:</strong> {data.requirements}
              </div>
              <div>
                <strong>Benefits:</strong> {data.benefits}
              </div>
              <div>
                <strong>Recruitment Source:</strong> {data.recruitment_source}
              </div>
            </>
          )}
        </div>
        {/* Approve button if draft */}
        {status === 'DRAFT' && (
          <div className='mt-4'>
            <button
              className='btn btn-primary'
              onClick={handleApprove}
              disabled={isApproving}
            >
              {isApproving ? 'Approving...' : 'Approve'}
            </button>
          </div>
        )}
        {/* Start process button if approved */}
        {status === 'APPROVED' && (
          <div className='mt-4'>
            <button
              className='btn btn-success'
              onClick={handleStart}
              disabled={isStarting}
            >
              {isStarting ? 'Starting...' : 'Start Recruitment Process'}
            </button>
          </div>
        )}
        {/* Complete button if in progress */}
        {status === 'IN_PROGRESS' && (
          <div className='mt-4'>
            <button
              className='btn btn-success'
              onClick={handleComplete}
              disabled={isCompleting}
            >
              {isCompleting ? 'Completing...' : 'Complete'}
            </button>
          </div>
        )}
      </div>

      {/* Bottom: Employees List */}
      <div className='rounded border bg-white p-6 shadow'>
        <h2 className='mb-4 text-lg font-bold'>Recruited Employees</h2>
        {isLoading ? (
          <div>Loading employees...</div>
        ) : error && !isNotFound ? (
          <div className='text-red-500'>Failed to load employees.</div>
        ) : recruitedEmployees && recruitedEmployees.length ? (
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            {recruitedEmployees.map((employee: Employee) => (
              <div key={employee.pkid} className='rounded border p-3'>
                <div>
                  <strong>ID:</strong> {employee.pkid}
                </div>
                <div>
                  <strong>Name:</strong> {employee.fullname}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div>No employees recruited yet.</div>
        )}
      </div>
    </div>
  );
};

export default RecruitmentRequestDetailComponent;
