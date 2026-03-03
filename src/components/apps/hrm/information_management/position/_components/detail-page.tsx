import {
  Box as IconBox,
  Calendar as IconCalendar,
  Clipboard as IconClipboardText,
  Folder as IconFolder,
  ListChecks as IconListCheck,
  Settings as IconSettings,
  Users as IconUsers,
} from 'lucide-react';
import React from 'react';

import { useGetPositionEmployee } from '@/hooks/hrm/position/useGetPositionByPkid';

import { EmployeeProperty } from '@/helpers/utils/hrm/employee';
import { PositionProperty } from '@/helpers/utils/hrm/position';

interface IPositionDetail {
  data: PositionProperty;
}

const PositionDetailComponent = ({ data }: IPositionDetail) => {
  const { data: employeeApiData } = useGetPositionEmployee(data.pkid);
  const employees = Array.isArray(employeeApiData)
    ? employeeApiData
    : employeeApiData?.data || [];

  // Calculate statistics
  const totalEmployees = employees?.length || 0;
  const headcountLimit = data?.headcount_limit || 0;
  const headcountUtilization =
    headcountLimit > 0
      ? Math.round((totalEmployees / headcountLimit) * 100)
      : 0;

  return (
    <div className='space-y-6'>
      {/* Modern Header */}
      <div className='panel bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 border border-purple-200 dark:border-purple-800'>
        <div className='mb-6'>
          <div className='flex items-center gap-3 mb-2'>
            <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg'>
              <IconBox className='h-6 w-6' />
            </div>
            <div>
              <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
                {data?.name || 'Position Details'}
              </h1>
              <div className='flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mt-1'>
                <span>Code: {data?.code || 'N/A'}</span>
                <span>•</span>
                <span>Level: {data?.level || 'N/A'}</span>
                <span>•</span>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    data?.status === 'ACTIVE'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200'
                      : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200'
                  }`}
                >
                  {data?.status || 'Unknown'}
                </span>
              </div>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-3 mt-6'>
            <div className='rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white shadow-lg'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-blue-100'>Current Employees</p>
                  <p className='text-2xl font-bold'>{totalEmployees}</p>
                </div>
                <IconUsers className='h-8 w-8 text-blue-200' />
              </div>
            </div>

            <div className='rounded-xl bg-gradient-to-r from-green-500 to-green-600 p-6 text-white shadow-lg'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-green-100'>Headcount Limit</p>
                  <p className='text-2xl font-bold'>
                    {headcountLimit || 'Unlimited'}
                  </p>
                </div>
                <IconBox className='h-8 w-8 text-green-200' />
              </div>
            </div>

            <div className='rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 p-6 text-white shadow-lg'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-orange-100'>Utilization</p>
                  <p className='text-2xl font-bold'>
                    {headcountLimit > 0 ? `${headcountUtilization}%` : 'N/A'}
                  </p>
                </div>
                <IconCalendar className='h-8 w-8 text-orange-200' />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Panel */}
      <div className='panel'>
        {/* === Basic Information === */}
        <div className='mb-8'>
          <div className='flex items-center gap-2 mb-4'>
            <IconBox className='h-5 w-5 text-purple-600 dark:text-purple-400' />
            <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
              Basic Information
            </h2>
          </div>
          <p className='mb-4 text-sm text-gray-500 dark:text-gray-400'>
            Core position details and organizational structure
          </p>

          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
            <div className='space-y-2'>
              <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                <IconBox className='h-4 w-4 text-purple-500' />
                Position ID
              </label>
              <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                <span className='text-gray-900 dark:text-white font-medium'>
                  {data?.pkid || 'N/A'}
                </span>
              </div>
            </div>

            <div className='space-y-2'>
              <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                <IconClipboardText className='h-4 w-4 text-blue-500' />
                Code
              </label>
              <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                <span className='text-gray-900 dark:text-white font-medium'>
                  {data?.code || 'N/A'}
                </span>
              </div>
            </div>

            <div className='space-y-2'>
              <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                <IconUsers className='h-4 w-4 text-green-500' />
                Position Name
              </label>
              <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                <span className='text-gray-900 dark:text-white font-medium'>
                  {data?.name || 'N/A'}
                </span>
              </div>
            </div>

            <div className='space-y-2'>
              <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                <IconFolder className='h-4 w-4 text-indigo-500' />
                Department
              </label>
              <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                <span className='text-gray-900 dark:text-white font-medium'>
                  {data?.department_pkid || 'N/A'}
                </span>
              </div>
            </div>

            <div className='space-y-2'>
              <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                <IconBox className='h-4 w-4 text-orange-500' />
                Parent Position
              </label>
              <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                <span className='text-gray-900 dark:text-white font-medium'>
                  {data?.parent_position_pkid || 'None'}
                </span>
              </div>
            </div>

            <div className='space-y-2'>
              <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                <IconListCheck className='h-4 w-4 text-purple-500' />
                Level
              </label>
              <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                <span className='text-gray-900 dark:text-white font-medium'>
                  {data?.level || 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <hr className='my-6 border-gray-200 dark:border-gray-700' />

        {/* === Employment Information === */}
        <div className='mb-8'>
          <div className='flex items-center gap-2 mb-4'>
            <IconClipboardText className='h-5 w-5 text-blue-600 dark:text-blue-400' />
            <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
              Employment Information
            </h2>
          </div>
          <p className='mb-4 text-sm text-gray-500 dark:text-gray-400'>
            Employment type, capacity, and organizational details
          </p>

          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
            <div className='space-y-2'>
              <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                <IconBox className='h-4 w-4 text-blue-500' />
                Category
              </label>
              <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                <span className='text-gray-900 dark:text-white font-medium'>
                  {data?.position_category || 'N/A'}
                </span>
              </div>
            </div>

            <div className='space-y-2'>
              <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                <IconClipboardText className='h-4 w-4 text-green-500' />
                Employment Type
              </label>
              <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                <span className='text-gray-900 dark:text-white font-medium'>
                  {data?.employment_type || 'N/A'}
                </span>
              </div>
            </div>

            <div className='space-y-2'>
              <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                <IconUsers className='h-4 w-4 text-orange-500' />
                Headcount Limit
              </label>
              <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                <span className='text-gray-900 dark:text-white font-medium'>
                  {data?.headcount_limit || 'Unlimited'}
                </span>
              </div>
            </div>

            <div className='space-y-2'>
              <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                <IconUsers className='h-4 w-4 text-purple-500' />
                Current Headcount
              </label>
              <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                <span className='text-gray-900 dark:text-white font-medium'>
                  {data?.current_headcount || '0'}
                </span>
              </div>
            </div>

            <div className='space-y-2'>
              <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                <IconSettings className='h-4 w-4 text-indigo-500' />
                Salary Grade
              </label>
              <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                <span className='text-gray-900 dark:text-white font-medium'>
                  {data?.salary_grade_pkid || 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <hr className='my-6 border-gray-200 dark:border-gray-700' />

        {/* === Timeline & Status === */}
        <div className='mb-8'>
          <div className='flex items-center gap-2 mb-4'>
            <IconCalendar className='h-5 w-5 text-green-600 dark:text-green-400' />
            <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
              Timeline & Status
            </h2>
          </div>
          <p className='mb-4 text-sm text-gray-500 dark:text-gray-400'>
            Position timeline, status, and effective dates
          </p>

          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
            <div className='space-y-2'>
              <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                <IconListCheck className='h-4 w-4 text-green-500' />
                Status
              </label>
              <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    data?.status === 'ACTIVE'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200'
                      : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200'
                  }`}
                >
                  {data?.status || 'Unknown'}
                </span>
              </div>
            </div>

            <div className='space-y-2'>
              <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                <IconCalendar className='h-4 w-4 text-blue-500' />
                Effective Date
              </label>
              <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                <span className='text-gray-900 dark:text-white font-medium'>
                  {data?.effective_date
                    ? new Date(data.effective_date).toLocaleDateString()
                    : 'N/A'}
                </span>
              </div>
            </div>

            <div className='space-y-2'>
              <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                <IconCalendar className='h-4 w-4 text-red-500' />
                End Date
              </label>
              <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                <span className='text-gray-900 dark:text-white font-medium'>
                  {data?.end_date
                    ? new Date(data.end_date).toLocaleDateString()
                    : 'Not set'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <hr className='my-6 border-gray-200 dark:border-gray-700' />

        {/* === Job Requirements === */}
        <div className='mb-8'>
          <div className='flex items-center gap-2 mb-4'>
            <IconListCheck className='h-5 w-5 text-orange-600 dark:text-orange-400' />
            <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
              Job Requirements
            </h2>
          </div>
          <p className='mb-4 text-sm text-gray-500 dark:text-gray-400'>
            Required qualifications, skills, and experience for this position
          </p>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <div className='space-y-4'>
              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <IconClipboardText className='h-4 w-4 text-orange-500' />
                  Minimum Qualifications
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-4 border border-gray-200 dark:border-gray-700 min-h-[100px]'>
                  <span className='text-gray-900 dark:text-white'>
                    {data?.min_qualifications ||
                      'No specific qualifications defined'}
                  </span>
                </div>
              </div>

              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <IconCalendar className='h-4 w-4 text-purple-500' />
                  Required Experience
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                  <span className='text-gray-900 dark:text-white font-medium'>
                    {data?.required_experience
                      ? `${data.required_experience} years`
                      : 'Not specified'}
                  </span>
                </div>
              </div>
            </div>

            <div className='space-y-4'>
              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <IconListCheck className='h-4 w-4 text-blue-500' />
                  Required Skills
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-4 border border-gray-200 dark:border-gray-700 min-h-[100px]'>
                  <span className='text-gray-900 dark:text-white'>
                    {data?.required_skills || 'No specific skills defined'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <hr className='my-6 border-gray-200 dark:border-gray-700' />

        {/* === Job Details === */}
        <div className='mb-8'>
          <div className='flex items-center gap-2 mb-4'>
            <IconSettings className='h-5 w-5 text-indigo-600 dark:text-indigo-400' />
            <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
              Job Details
            </h2>
          </div>
          <p className='mb-4 text-sm text-gray-500 dark:text-gray-400'>
            Detailed job description, responsibilities, and work arrangements
          </p>

          <div className='space-y-6'>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <IconClipboardText className='h-4 w-4 text-indigo-500' />
                  Job Description
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-4 border border-gray-200 dark:border-gray-700 min-h-[120px]'>
                  <span className='text-gray-900 dark:text-white'>
                    {data?.job_description || 'No job description provided'}
                  </span>
                </div>
              </div>

              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <IconListCheck className='h-4 w-4 text-green-500' />
                  Responsibilities
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-4 border border-gray-200 dark:border-gray-700 min-h-[120px]'>
                  <span className='text-gray-900 dark:text-white'>
                    {data?.responsibilities || 'No responsibilities defined'}
                  </span>
                </div>
              </div>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <IconFolder className='h-4 w-4 text-blue-500' />
                  Work Location
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                  <span className='text-gray-900 dark:text-white font-medium'>
                    {data?.work_location || 'Not specified'}
                  </span>
                </div>
              </div>

              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <IconCalendar className='h-4 w-4 text-orange-500' />
                  Work Schedule
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                  <span className='text-gray-900 dark:text-white font-medium'>
                    {data?.work_schedule || 'Standard schedule'}
                  </span>
                </div>
              </div>

              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <IconSettings className='h-4 w-4 text-purple-500' />
                  Additional Allowances
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                  <span className='text-gray-900 dark:text-white font-medium'>
                    {data?.additional_allowances || 'None specified'}
                  </span>
                </div>
              </div>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <IconClipboardText className='h-4 w-4 text-gray-500' />
                  Description
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-4 border border-gray-200 dark:border-gray-700 min-h-[100px]'>
                  <span className='text-gray-900 dark:text-white'>
                    {data?.description || 'No additional description provided'}
                  </span>
                </div>
              </div>

              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <IconFolder className='h-4 w-4 text-yellow-500' />
                  Notes
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-4 border border-gray-200 dark:border-gray-700 min-h-[100px]'>
                  <span className='text-gray-900 dark:text-white'>
                    {data?.notes || 'No notes available'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <hr className='my-6 border-gray-200 dark:border-gray-700' />

        {/* === Employees in Position === */}
        <div className='space-y-5'>
          <div className='flex items-center gap-2 mb-4'>
            <IconUsers className='h-5 w-5 text-purple-600 dark:text-purple-400' />
            <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
              Employees in this Position
            </h2>
            <span className='bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-200 px-3 py-1 rounded-full text-sm font-medium'>
              {employees?.length || 0} employees
            </span>
          </div>

          {employees && employees.length > 0 ? (
            <div className='overflow-x-auto bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm'>
              <table className='min-w-full divide-y divide-gray-200 dark:divide-gray-700'>
                <thead className='bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20'>
                  <tr>
                    <th className='px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider'>
                      Employee Code
                    </th>
                    <th className='px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider'>
                      Employee Name
                    </th>
                    <th className='px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider'>
                      Join Date
                    </th>
                  </tr>
                </thead>
                <tbody className='bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700'>
                  {employees.map(
                    (employee: EmployeeProperty, index: number) => (
                      <tr
                        key={employee.pkid}
                        className={`hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors duration-200 ${
                          index % 2 === 0
                            ? 'bg-white dark:bg-gray-900'
                            : 'bg-gray-50 dark:bg-gray-800'
                        }`}
                      >
                        <td className='px-6 py-4 whitespace-nowrap'>
                          <div className='flex items-center'>
                            <div className='flex-shrink-0 h-8 w-8 bg-purple-100 dark:bg-purple-900/50 rounded-full flex items-center justify-center'>
                              <IconUsers className='h-4 w-4 text-purple-600 dark:text-purple-400' />
                            </div>
                            <div className='ml-3'>
                              <span className='text-sm font-medium text-gray-900 dark:text-white'>
                                {employee.code}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className='px-6 py-4 whitespace-nowrap'>
                          <span className='text-sm text-gray-900 dark:text-white font-medium'>
                            {employee.fullname}
                          </span>
                        </td>
                        <td className='px-6 py-4 whitespace-nowrap'>
                          <span className='text-sm text-gray-600 dark:text-gray-400'>
                            {new Date(employee.join_date).toLocaleDateString(
                              'en-US',
                              {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              },
                            )}
                          </span>
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className='text-center py-12 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-lg border border-gray-200 dark:border-gray-700'>
              <div className='flex justify-center mb-4'>
                <div className='h-16 w-16 bg-purple-100 dark:bg-purple-900/50 rounded-full flex items-center justify-center'>
                  <IconUsers className='h-8 w-8 text-purple-600 dark:text-purple-400' />
                </div>
              </div>
              <h3 className='text-lg font-medium text-gray-900 dark:text-white mb-2'>
                No Employees Found
              </h3>
              <p className='text-gray-500 dark:text-gray-400'>
                This position currently has no employees assigned to it.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PositionDetailComponent;
