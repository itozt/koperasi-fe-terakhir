import { Tab } from '@headlessui/react';
import { Calendar, Folder, Mail, Phone, Users } from 'lucide-react';
import React, { Fragment } from 'react';

import { useGetAllPosition } from '@/hooks/hrm/position/useGetAllPosition';

import { DepartmentProperty } from '@/helpers/utils/hrm/department';

interface IDepartmentDetail {
  data: DepartmentProperty;
}

interface Position {
  pkid: number;
  department_pkid: number;
  code: string;
  name: string;
  level: number;
  position_category: string;
  employment_type: string;
  current_headcount: number;
  status: string;
}

const DepartmentDetailComponent = ({ data }: IDepartmentDetail) => {
  const { data: listPosition } = useGetAllPosition();

  // Filter positions by department_pkid
  const filteredPositions = listPosition?.data?.filter(
    (position: Position) => position.department_pkid === data.pkid,
  );

  // Calculate statistics
  const totalPositions = filteredPositions?.length || 0;
  const activePositions =
    filteredPositions?.filter((pos: Position) => pos.status === 'Active')
      ?.length || 0;
  const totalHeadcount =
    filteredPositions?.reduce(
      (sum: number, pos: Position) => sum + (pos.current_headcount || 0),
      0,
    ) || 0;

  return (
    <div className='space-y-6'>
      {/* Modern Header */}
      <div className='panel border-white-light'>
        <div className='mb-6'>
          <div className='flex items-center gap-3 mb-2'>
            <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'>
              <Users className='h-6 w-6' />
            </div>
            <div>
              <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
                {data?.name || 'Department Details'}
              </h1>
              <p className='text-sm text-gray-600 dark:text-gray-400'>
                Comprehensive information and statistics for this department
              </p>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-3 mt-6'>
            <div className='rounded-xl bg-gradient-to-r from-green-500 to-green-600 p-6 text-white shadow-lg'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-green-100'>Total Positions</p>
                  <p className='text-2xl font-bold'>{totalPositions}</p>
                </div>
                <Folder className='h-8 w-8 text-green-200' />
              </div>
            </div>

            <div className='rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white shadow-lg'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-blue-100'>Active Positions</p>
                  <p className='text-2xl font-bold'>{activePositions}</p>
                </div>
                <Users className='h-8 w-8 text-blue-200' />
              </div>
            </div>

            <div className='rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 p-6 text-white shadow-lg'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-purple-100'>Total Headcount</p>
                  <p className='text-2xl font-bold'>{totalHeadcount}</p>
                </div>
                <Users className='h-8 w-8 text-purple-200' />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Panel */}
      <div className='panel border-white-light h-full gap-5 space-y-5 px-5'>
        <Tab.Group>
          <Tab.List className='border-white-light mt-3 flex flex-wrap border-b dark:border-[#191e3a]'>
            <Tab as={Fragment}>
              {({ selected }) => (
                <button
                  type='button'
                  className={`${
                    selected
                      ? '!border-white-light text-primary !border-b-white !outline-none dark:!border-[#191e3a] dark:!border-b-black'
                      : ''
                  } hover:text-primary -mb-[1px] block border border-transparent p-3.5 py-2 dark:hover:border-b-black`}
                >
                  Information of Department
                </button>
              )}
            </Tab>
          </Tab.List>
          <Tab.Panels className='text-sm'>
            <Tab.Panel>
              <div className='active pt-5'>
                {/* === Department Information === */}
                <div className='mb-8'>
                  <div className='rounded-xl bg-white dark:bg-[#1b2e4b] border border-white-light dark:border-[#191e3a] shadow-lg'>
                    <div className='p-6 border-b border-white-light dark:border-[#191e3a]'>
                      <div className='flex items-center gap-3 mb-2'>
                        <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white'>
                          <Folder className='h-5 w-5' />
                        </div>
                        <div>
                          <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
                            Department Information
                          </h2>
                          <p className='text-sm text-gray-600 dark:text-gray-400'>
                            Key details and attributes of this department
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className='p-6'>
                      {/* Basic Information Grid */}
                      <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
                        <div className='space-y-2'>
                          <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                            <Folder className='h-4 w-4 text-blue-500' />
                            Department ID
                          </label>
                          <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                            <span className='text-gray-900 dark:text-white font-medium'>
                              {data?.pkid || 'N/A'}
                            </span>
                          </div>
                        </div>

                        <div className='space-y-2'>
                          <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                            <Folder className='h-4 w-4 text-green-500' />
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
                            <Users className='h-4 w-4 text-purple-500' />
                            Name
                          </label>
                          <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                            <span className='text-gray-900 dark:text-white font-medium'>
                              {data?.name || 'N/A'}
                            </span>
                          </div>
                        </div>

                        <div className='space-y-2'>
                          <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                            <Users className='h-4 w-4 text-indigo-500' />
                            Parent Department
                          </label>
                          <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                            <span className='text-gray-900 dark:text-white font-medium'>
                              {data?.parent_department_pkid || 'N/A'}
                            </span>
                          </div>
                        </div>

                        <div className='space-y-2'>
                          <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                            <Folder className='h-4 w-4 text-orange-500' />
                            Level
                          </label>
                          <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                            <span className='text-gray-900 dark:text-white font-medium'>
                              {data?.level || 'N/A'}
                            </span>
                          </div>
                        </div>

                        <div className='space-y-2'>
                          <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                            <Users className='h-4 w-4 text-red-500' />
                            Department Head
                          </label>
                          <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                            <span className='text-gray-900 dark:text-white font-medium'>
                              {data?.department_head_pkid || 'N/A'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Financial Information */}
                      <div className='mt-8'>
                        <h3 className='text-md font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2'>
                          <Folder className='h-5 w-5 text-green-600' />
                          Financial Information
                        </h3>
                        <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                          <div className='space-y-2'>
                            <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                              Cost Center Code
                            </label>
                            <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                              <span className='text-gray-900 dark:text-white font-medium'>
                                {data?.cost_center_code || 'N/A'}
                              </span>
                            </div>
                          </div>

                          <div className='space-y-2'>
                            <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                              Budget Code
                            </label>
                            <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                              <span className='text-gray-900 dark:text-white font-medium'>
                                {data?.budget_code || 'N/A'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Contact Information */}
                      <div className='mt-8'>
                        <h3 className='text-md font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2'>
                          <Phone className='h-5 w-5 text-blue-600' />
                          Contact Information
                        </h3>
                        <div className='grid grid-cols-1 gap-6 md:grid-cols-3'>
                          <div className='space-y-2'>
                            <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                              <Folder className='h-4 w-4 text-gray-500' />
                              Location
                            </label>
                            <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                              <span className='text-gray-900 dark:text-white font-medium'>
                                {data?.location || 'N/A'}
                              </span>
                            </div>
                          </div>

                          <div className='space-y-2'>
                            <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                              <Phone className='h-4 w-4 text-green-500' />
                              Phone
                            </label>
                            <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                              <span className='text-gray-900 dark:text-white font-medium'>
                                {data?.phone || 'N/A'}
                              </span>
                            </div>
                          </div>

                          <div className='space-y-2'>
                            <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                              <Mail className='h-4 w-4 text-blue-500' />
                              Email
                            </label>
                            <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                              <span className='text-gray-900 dark:text-white font-medium'>
                                {data?.email || 'N/A'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Dates and Status */}
                      <div className='mt-8'>
                        <h3 className='text-md font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2'>
                          <Calendar className='h-5 w-5 text-purple-600' />
                          Timeline & Status
                        </h3>
                        <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4'>
                          <div className='space-y-2'>
                            <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                              <Calendar className='h-4 w-4 text-green-500' />
                              Start Date
                            </label>
                            <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                              <span className='text-gray-900 dark:text-white font-medium'>
                                {data?.start_date
                                  ? new Date(
                                      data.start_date,
                                    ).toLocaleDateString()
                                  : 'N/A'}
                              </span>
                            </div>
                          </div>

                          <div className='space-y-2'>
                            <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                              <Calendar className='h-4 w-4 text-red-500' />
                              End Date
                            </label>
                            <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                              <span className='text-gray-900 dark:text-white font-medium'>
                                {data?.end_date
                                  ? new Date(data.end_date).toLocaleDateString()
                                  : 'N/A'}
                              </span>
                            </div>
                          </div>

                          <div className='space-y-2'>
                            <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                              Department Type
                            </label>
                            <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                              <span className='text-gray-900 dark:text-white font-medium'>
                                {data?.department_type || 'N/A'}
                              </span>
                            </div>
                          </div>

                          <div className='space-y-2'>
                            <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                              Status
                            </label>
                            <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  data?.status === 'Active'
                                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                    : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                                }`}
                              >
                                {data?.status || 'N/A'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Employee Information */}
                      <div className='mt-8'>
                        <h3 className='text-md font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2'>
                          <Users className='h-5 w-5 text-indigo-600' />
                          Employee Information
                        </h3>
                        <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                          <div className='space-y-2'>
                            <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                              Employee Count
                            </label>
                            <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                              <span className='text-gray-900 dark:text-white font-medium'>
                                {data?.employee_count || 'N/A'}
                              </span>
                            </div>
                          </div>

                          <div className='space-y-2'>
                            <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                              Max Employee Count
                            </label>
                            <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                              <span className='text-gray-900 dark:text-white font-medium'>
                                {data?.max_employee_count || 'N/A'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Description Fields */}
                      <div className='mt-8 space-y-6'>
                        <div className='space-y-2'>
                          <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                            Description
                          </label>
                          <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-4 border border-gray-200 dark:border-gray-700'>
                            <p className='text-gray-900 dark:text-white text-sm leading-relaxed'>
                              {data?.description || 'No description available'}
                            </p>
                          </div>
                        </div>

                        <div className='space-y-2'>
                          <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                            Responsibilities
                          </label>
                          <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-4 border border-gray-200 dark:border-gray-700'>
                            <p className='text-gray-900 dark:text-white text-sm leading-relaxed'>
                              {data?.responsibilities ||
                                'No responsibilities defined'}
                            </p>
                          </div>
                        </div>

                        <div className='space-y-2'>
                          <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                            Objectives
                          </label>
                          <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-4 border border-gray-200 dark:border-gray-700'>
                            <p className='text-gray-900 dark:text-white text-sm leading-relaxed'>
                              {data?.objectives || 'No objectives defined'}
                            </p>
                          </div>
                        </div>

                        <div className='space-y-2'>
                          <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                            Notes
                          </label>
                          <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-4 border border-gray-200 dark:border-gray-700'>
                            <p className='text-gray-900 dark:text-white text-sm leading-relaxed'>
                              {data?.notes || 'No notes available'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* === Positions Table === */}
                <div className='rounded-xl bg-white dark:bg-[#1b2e4b] border border-white-light dark:border-[#191e3a] shadow-lg'>
                  <div className='p-6 border-b border-white-light dark:border-[#191e3a]'>
                    <div className='flex items-center gap-3 mb-2'>
                      <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-purple-500 to-purple-600 text-white'>
                        <Users className='h-5 w-5' />
                      </div>
                      <div>
                        <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
                          Department Positions
                        </h2>
                        <p className='text-sm text-gray-600 dark:text-gray-400'>
                          List of all positions within this department
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className='p-6'>
                    {filteredPositions && filteredPositions.length > 0 ? (
                      <div className='overflow-x-auto'>
                        <table className='min-w-full'>
                          <thead>
                            <tr className='border-b border-gray-200 dark:border-gray-700'>
                              <th className='px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white'>
                                Code
                              </th>
                              <th className='px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white'>
                                Name
                              </th>
                              <th className='px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white'>
                                Level
                              </th>
                              <th className='px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white'>
                                Category
                              </th>
                              <th className='px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white'>
                                Employment Type
                              </th>
                              <th className='px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white'>
                                Headcount
                              </th>
                              <th className='px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white'>
                                Status
                              </th>
                            </tr>
                          </thead>
                          <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                            {filteredPositions.map(
                              (position: Position, index: number) => (
                                <tr
                                  key={position.pkid}
                                  className={`hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                                    index % 2 === 0
                                      ? 'bg-white dark:bg-[#1b2e4b]'
                                      : 'bg-gray-50 dark:bg-gray-800'
                                  }`}
                                >
                                  <td className='px-4 py-3 text-sm text-gray-900 dark:text-white font-medium'>
                                    {position.code}
                                  </td>
                                  <td className='px-4 py-3 text-sm text-gray-900 dark:text-white'>
                                    {position.name}
                                  </td>
                                  <td className='px-4 py-3 text-sm text-gray-600 dark:text-gray-300'>
                                    {position.level}
                                  </td>
                                  <td className='px-4 py-3 text-sm text-gray-600 dark:text-gray-300'>
                                    {position.position_category}
                                  </td>
                                  <td className='px-4 py-3 text-sm text-gray-600 dark:text-gray-300'>
                                    {position.employment_type}
                                  </td>
                                  <td className='px-4 py-3 text-sm text-gray-600 dark:text-gray-300'>
                                    <span className='inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'>
                                      {position.current_headcount}
                                    </span>
                                  </td>
                                  <td className='px-4 py-3 text-sm'>
                                    <span
                                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                        position.status === 'Active'
                                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                          : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                                      }`}
                                    >
                                      {position.status}
                                    </span>
                                  </td>
                                </tr>
                              ),
                            )}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className='text-center py-12'>
                        <Users className='mx-auto h-12 w-12 text-gray-400' />
                        <h3 className='mt-2 text-sm font-medium text-gray-900 dark:text-white'>
                          No positions found
                        </h3>
                        <p className='mt-1 text-sm text-gray-500 dark:text-gray-400'>
                          No positions are currently assigned to this
                          department.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Tab.Panel>
            <Tab.Panel>Disabled</Tab.Panel>
          </Tab.Panels>
        </Tab.Group>
      </div>
    </div>
  );
};

export default DepartmentDetailComponent;
