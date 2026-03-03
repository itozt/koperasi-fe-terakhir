import { Tab } from '@headlessui/react';
import { CheckIcon, PencilIcon, XMarkIcon } from '@heroicons/react/24/outline';
import Tippy from '@tippyjs/react';
import {
  Edit as IconEdit,
  Plus as IconPlus,
  Trash2 as IconTrashLines,
} from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { useGetFamilyMemberByEmployee } from '@/hooks/hrm/employee/useGetEmployeeByPkid';
import { useUpdateEmployee } from '@/hooks/hrm/employee/useUpdateEmployee';
import { useDeleteFamilyMember } from '@/hooks/hrm/family_member/useDeleteFamilyMember';

import {
  educationLevelOptions,
  employeeCategoryOptions,
  EmployeeProperty,
  employeeStatusOptions,
  employmentStatusOptions,
  genderOptions,
  hiringTypeOptions,
  maritalStatusOptions,
  ptkpStatusOptions,
  taxCalculationMethodOptions,
  taxStatusOptions,
} from '@/helpers/utils/hrm/employee';
import { FamilyMemberProperty } from '@/helpers/utils/hrm/familymember';

// Define missing blood type options
const bloodTypeOptions = [
  { value: 'A', label: 'A' },
  { value: 'B', label: 'B' },
  { value: 'AB', label: 'AB' },
  { value: 'O', label: 'O' },
];

const religionOptions = [
  { value: 'Islam', label: 'Islam' },
  { value: 'Kristen', label: 'Kristen' },
  { value: 'Katolik', label: 'Katolik' },
  { value: 'Hindu', label: 'Hindu' },
  { value: 'Buddha', label: 'Buddha' },
  { value: 'Konghucu', label: 'Konghucu' },
];

import ModalFamilyMember from './modal-family-member';

interface IEmployeeDetail {
  data: EmployeeProperty;
  onDataUpdate?: () => void;
}

const EmployeeDetailComponent = ({ data, onDataUpdate }: IEmployeeDetail) => {
  const [modalFamilyMember, setModalFamilyMember] = useState(false);
  const [editFamilyMember, setEditFamilyMember] =
    useState<FamilyMemberProperty | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedData, setEditedData] = useState<EmployeeProperty>(data);

  // Update editedData when data prop changes
  useEffect(() => {
    setEditedData(data);
  }, [data]);

  const {
    data: familyMembersData,
    isLoading,
    error,
    refetch: refetchFamilyMembers,
  } = useGetFamilyMemberByEmployee(data.pkid);

  const { mutateAsync: deleteFamilyMember } = useDeleteFamilyMember();
  const { mutateAsync: updateEmployee, isPending: isUpdating } =
    useUpdateEmployee();

  const familyMembers: FamilyMemberProperty[] = Array.isArray(familyMembersData)
    ? familyMembersData
    : [];

  const handleAddFamilyMember = () => {
    setEditFamilyMember(null);
    setModalFamilyMember(true);
  };

  const handleEditFamilyMember = (familyMember: FamilyMemberProperty) => {
    setEditFamilyMember(familyMember);
    setModalFamilyMember(true);
  };

  const handleDeleteFamilyMember = async (
    familyMember: FamilyMemberProperty,
  ) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `You want to delete ${familyMember.name}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
    });

    if (result.isConfirmed) {
      try {
        await deleteFamilyMember({ data: [familyMember.pkid] });
        await Swal.fire(
          'Deleted!',
          'Family member has been deleted.',
          'success',
        );
        refetchFamilyMembers();
      } catch {
        await Swal.fire('Error!', 'Failed to delete family member.', 'error');
      }
    }
  };

  const handleModalSuccess = () => {
    refetchFamilyMembers();
  };

  const handleEditToggle = () => {
    if (isEditMode) {
      // Cancel edit - reset data
      setEditedData(data);
    }
    setIsEditMode(!isEditMode);
  };

  const handleFieldChange = (
    field: keyof EmployeeProperty,
    value: string | number | Date | null,
  ) => {
    setEditedData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    try {
      await updateEmployee({
        pkid: data.pkid,
        data: editedData,
      });

      await Swal.fire('Success!', 'Employee updated successfully', 'success');
      setIsEditMode(false);

      // Call the refresh callback if provided
      if (onDataUpdate) {
        onDataUpdate();
      }
    } catch {
      await Swal.fire('Error!', 'Failed to update employee', 'error');
    }
  };

  // Helper function to format date for input
  const formatDateForInput = (
    dateValue: string | Date | null | undefined,
  ): string => {
    if (!dateValue) return '';
    const date = new Date(dateValue);
    return date.toISOString().split('T')[0]; // Returns YYYY-MM-DD format
  };

  // Helper function to render editable field
  const renderEditableField = (
    label: string,
    field: keyof EmployeeProperty,
    type: 'text' | 'email' | 'tel' | 'number' | 'date' | 'select' = 'text',
    options?: Array<{ value: string | number; label: string }>,
    currentValue?: string | number | null,
  ) => {
    const rawValue =
      currentValue !== undefined
        ? currentValue
        : isEditMode
          ? editedData[field]
          : data[field];

    if (isEditMode) {
      if (type === 'select' && options) {
        return (
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              {label}
            </label>
            <select
              className='form-select'
              value={String(rawValue || '')}
              onChange={e => handleFieldChange(field, e.target.value)}
            >
              <option value=''>Select {label}</option>
              {options.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        );
      } else if (type === 'date') {
        return (
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              {label}
            </label>
            <input
              type='date'
              className='form-input'
              value={formatDateForInput(rawValue as string)}
              onChange={e => handleFieldChange(field, e.target.value || null)}
            />
          </div>
        );
      } else {
        return (
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              {label}
            </label>
            <input
              type={type}
              className='form-input'
              value={String(rawValue || '')}
              onChange={e => {
                const newValue =
                  type === 'number'
                    ? e.target.value
                      ? Number(e.target.value)
                      : null
                    : e.target.value;
                handleFieldChange(field, newValue);
              }}
            />
          </div>
        );
      }
    } else {
      // Display mode
      let displayValue = '';
      if (rawValue) {
        if (type === 'date') {
          displayValue = new Date(rawValue as string).toLocaleDateString();
        } else if (type === 'select' && options) {
          const option = options.find(opt => opt.value === rawValue);
          displayValue = option ? option.label : String(rawValue);
        } else {
          displayValue = String(rawValue);
        }
      }

      return (
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-1'>
            {label}
          </label>
          <input className='form-input' value={displayValue} disabled />
        </div>
      );
    }
  };
  const FamilyMembersTable = ({
    familyMembers,
  }: {
    familyMembers: FamilyMemberProperty[];
  }) => (
    <div className='overflow-x-auto'>
      <table className='min-w-full divide-y divide-gray-200'>
        <thead>
          <tr>
            <th className='px-4 py-2'>Name</th>
            <th className='px-4 py-2'>Relationship</th>
            <th className='px-4 py-2'>Gender</th>
            <th className='px-4 py-2'>Birth Date</th>
            <th className='px-4 py-2'>Marital Status</th>
            <th className='px-4 py-2'>Education</th>
            <th className='px-4 py-2'>Employment</th>
            <th className='px-4 py-2'>Dependent</th>
            <th className='px-4 py-2 text-center'>Actions</th>
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            <tr>
              <td colSpan={9} className='py-4 text-center'>
                Loading...
              </td>
            </tr>
          ) : error ? (
            <tr>
              <td colSpan={9} className='py-4 text-center text-red-500'>
                Error loading family members.
              </td>
            </tr>
          ) : familyMembers.length === 0 ? (
            <tr>
              <td colSpan={9} className='py-4 text-center'>
                No family members found.
              </td>
            </tr>
          ) : (
            familyMembers.map(fm => (
              <tr key={fm.pkid} className='border-b'>
                <td className='px-4 py-2'>{fm.name}</td>
                <td className='px-4 py-2'>
                  {fm.relationship_type}{' '}
                  {fm.relationship_detail ? `(${fm.relationship_detail})` : ''}
                </td>
                <td className='px-4 py-2'>{fm.gender}</td>
                <td className='px-4 py-2'>
                  {fm.birth_date
                    ? new Date(fm.birth_date).toLocaleDateString()
                    : ''}
                </td>
                <td className='px-4 py-2'>{fm.marital_status || '-'}</td>
                <td className='px-4 py-2'>{fm.education_level || '-'}</td>
                <td className='px-4 py-2'>{fm.employment_status || '-'}</td>
                <td className='px-4 py-2'>{fm.is_dependent ? 'Yes' : 'No'}</td>
                <td className='px-4 py-2 text-center'>
                  <div className='flex items-center justify-center gap-2'>
                    <Tippy content='Edit'>
                      <button
                        type='button'
                        className='text-blue-600 hover:text-blue-800'
                        onClick={() => handleEditFamilyMember(fm)}
                      >
                        <IconEdit className='h-4 w-4' />
                      </button>
                    </Tippy>{' '}
                    <Tippy content='Delete'>
                      <button
                        type='button'
                        className='text-red-600 hover:text-red-800'
                        onClick={() => handleDeleteFamilyMember(fm)}
                      >
                        <IconTrashLines className='h-4 w-4' />
                      </button>
                    </Tippy>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  return (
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
                Employee Information
              </button>
            )}
          </Tab>
          {/* more tabs for Workflow, Performance, Training, Family Members. */}
          <Tab as={Fragment}>
            {({ selected }) => (
              <button
                type='button'
                className={`$${
                  selected
                    ? '!border-white-light text-primary !border-b-white !outline-none dark:!border-[#191e3a] dark:!border-b-black'
                    : ''
                } hover:text-primary -mb-[1px] block border border-transparent p-3.5 py-2 dark:hover:border-b-black`}
              >
                Family Members
              </button>
            )}
          </Tab>
        </Tab.List>
        <Tab.Panels className='text-sm'>
          <Tab.Panel>
            <div className='active pt-5'>
              {/* === Header with Edit Button === */}
              <div className='mb-6 flex items-center justify-between'>
                <h1 className='text-2xl font-bold text-gray-900'>
                  {data.fullname}
                </h1>
                <div className='flex gap-2'>
                  {isEditMode ? (
                    <>
                      <button
                        onClick={handleSave}
                        disabled={isUpdating}
                        className='inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50'
                      >
                        <CheckIcon className='h-4 w-4 mr-1' />
                        {isUpdating ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        onClick={handleEditToggle}
                        className='inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500'
                      >
                        <XMarkIcon className='h-4 w-4 mr-1' />
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={handleEditToggle}
                      className='inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                    >
                      <PencilIcon className='h-4 w-4 mr-1' />
                      Edit Employee
                    </button>
                  )}
                </div>
              </div>

              {/* === Personal Information === */}
              <div className='mb-8'>
                <h2 className='text-primary mb-1 text-lg font-bold'>
                  Personal Information
                </h2>
                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                  {renderEditableField('Full Name', 'fullname', 'text')}
                  {renderEditableField(
                    'Gender',
                    'gender',
                    'select',
                    genderOptions,
                  )}
                  {renderEditableField('Birth Place', 'birth_place', 'text')}
                  {renderEditableField('Birth Date', 'birth_date', 'date')}
                  {renderEditableField(
                    'Marital Status',
                    'marital_status',
                    'select',
                    maritalStatusOptions,
                  )}
                  {renderEditableField(
                    'Religion',
                    'religion',
                    'select',
                    religionOptions,
                  )}
                  {renderEditableField(
                    'Blood Type',
                    'blood_type',
                    'select',
                    bloodTypeOptions,
                  )}
                  {renderEditableField('NIK', 'nik', 'text')}
                  {renderEditableField('NPWP', 'npwp', 'text')}
                  {renderEditableField(
                    'BPJS Kesehatan',
                    'bpjs_kesehatan',
                    'text',
                  )}
                  {renderEditableField(
                    'BPJS Ketenagakerjaan',
                    'bpjs_ketenagakerjaan',
                    'text',
                  )}
                </div>
              </div>
              <hr className='my-6 border-t border-gray-200' />
              {/* === Contact Information === */}
              <div className='mb-8'>
                <h2 className='text-primary mb-1 text-lg font-bold'>
                  Contact Information
                </h2>
                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                  {renderEditableField('Email', 'email', 'email')}
                  {renderEditableField('Phone', 'phone', 'tel')}
                  {renderEditableField('Address', 'address', 'text')}
                  {renderEditableField('City', 'city', 'text')}
                  {renderEditableField('Province', 'province', 'text')}
                  {renderEditableField('Postal Code', 'postal_code', 'text')}
                  {renderEditableField('Country', 'country', 'text')}
                </div>
              </div>
              <hr className='my-6 border-t border-gray-200' />
              {/* === Emergency Contact === */}
              <div className='mb-8'>
                <h2 className='text-primary mb-1 text-lg font-bold'>
                  Emergency Contact
                </h2>
                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                  {renderEditableField(
                    'Contact Name',
                    'emergency_contact_name',
                    'text',
                  )}
                  {renderEditableField(
                    'Contact Phone',
                    'emergency_contact_phone',
                    'tel',
                  )}
                  {renderEditableField(
                    'Contact Relation',
                    'emergency_contact_relation',
                    'text',
                  )}
                </div>
              </div>
              <hr className='my-6 border-t border-gray-200' />
              {/* === Employment Data === */}
              <div className='mb-8'>
                <h2 className='text-primary mb-1 text-lg font-bold'>
                  Employment Data
                </h2>
                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                  {/* Non-editable fields */}
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-1'>
                      Employee ID
                    </label>
                    <input
                      className='form-input'
                      value={data?.pkid || ''}
                      disabled
                    />
                  </div>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-1'>
                      Employee Code
                    </label>
                    <input
                      className='form-input'
                      value={data?.code || ''}
                      disabled
                    />
                  </div>
                  {/* Editable fields */}
                  {renderEditableField(
                    'Recruitment Request ID',
                    'recruitment_request_pkid',
                    'number',
                  )}
                  {renderEditableField(
                    'Hiring Type',
                    'hiring_type',
                    'select',
                    hiringTypeOptions,
                  )}
                  {renderEditableField('Hiring Notes', 'hiring_notes', 'text')}
                  {renderEditableField(
                    'Position ID',
                    'position_pkid',
                    'number',
                  )}
                  {renderEditableField(
                    'Department ID',
                    'department_pkid',
                    'number',
                  )}
                  {renderEditableField(
                    'Salary Grade ID',
                    'salary_grade_pkid',
                    'number',
                  )}
                  {renderEditableField(
                    'Employee Category',
                    'employee_category',
                    'select',
                    employeeCategoryOptions,
                  )}
                  {renderEditableField(
                    'Employment Status',
                    'employment_status',
                    'select',
                    employmentStatusOptions,
                  )}
                  {renderEditableField(
                    'Employee Status',
                    'employee_status',
                    'select',
                    employeeStatusOptions,
                  )}
                  {renderEditableField('Join Date', 'join_date', 'date')}
                  {renderEditableField(
                    'Contract Start Date',
                    'contract_start_date',
                    'date',
                  )}
                  {renderEditableField(
                    'Contract End Date',
                    'contract_end_date',
                    'date',
                  )}
                  {renderEditableField(
                    'Termination Date',
                    'termination_date',
                    'date',
                  )}
                  {renderEditableField(
                    'Years of Service',
                    'years_of_service',
                    'number',
                  )}
                </div>
              </div>
              <hr className='my-6 border-t border-gray-200' />
              {/* === Tax & Insurance === */}
              <div className='mb-8'>
                <h2 className='text-primary mb-1 text-lg font-bold'>
                  Tax & Insurance
                </h2>
                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                  {renderEditableField(
                    'Tax Calculation Method',
                    'tax_calculation_method',
                    'select',
                    taxCalculationMethodOptions,
                  )}
                  {renderEditableField(
                    'Tax Period Start',
                    'tax_period_start',
                    'date',
                  )}
                  {renderEditableField(
                    'Tax Period End',
                    'tax_period_end',
                    'date',
                  )}
                  {renderEditableField('Tax Notes', 'tax_notes', 'text')}
                  {renderEditableField(
                    'Tax Status',
                    'tax_status',
                    'select',
                    taxStatusOptions,
                  )}
                  {renderEditableField('PTKP ID', 'ptkp_pkid', 'number')}
                  {renderEditableField(
                    'PTKP Status',
                    'ptkp_status',
                    'select',
                    ptkpStatusOptions,
                  )}
                  {renderEditableField(
                    'PTKP Status Notes',
                    'ptkp_status_notes',
                    'text',
                  )}
                  {renderEditableField('Charity ID', 'amal_pkid', 'number')}
                  {renderEditableField(
                    'Insurance ID',
                    'asuransi_pkid',
                    'number',
                  )}
                </div>
              </div>
              <hr className='my-6 border-t border-gray-200' />
              {/* === Education Background === */}
              <div className='mb-8'>
                <h2 className='text-primary mb-1 text-lg font-bold'>
                  Education Background
                </h2>
                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                  {renderEditableField(
                    'Education Level',
                    'education_level',
                    'select',
                    educationLevelOptions,
                  )}
                  {renderEditableField('Major', 'education_major', 'text')}
                  {renderEditableField(
                    'Institution',
                    'education_institution',
                    'text',
                  )}
                  {renderEditableField(
                    'Graduation Year',
                    'education_graduation_year',
                    'number',
                  )}
                </div>
              </div>
              <hr className='my-6 border-t border-gray-200' />
              {/* === Document URLs === */}
              <div className='mb-8'>
                <h2 className='text-primary mb-1 text-lg font-bold'>
                  Document URLs
                </h2>
                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                  {renderEditableField(
                    'Profile Photo URL',
                    'profile_photo_url',
                    'text',
                  )}
                  {renderEditableField(
                    'Signature URL',
                    'signature_url',
                    'text',
                  )}
                  {renderEditableField('KTP URL', 'ktp_url', 'text')}
                  {renderEditableField(
                    'Family Card URL',
                    'kartu_keluarga_url',
                    'text',
                  )}
                  {renderEditableField('Diploma URL', 'ijazah_url', 'text')}
                  {renderEditableField(
                    'Tax Documents URL',
                    'tax_documents_url',
                    'text',
                  )}
                </div>
              </div>
              <hr className='my-6 border-t border-gray-200' />
              {/* === Miscellaneous === */}
              <div className='mb-8'>
                <h2 className='text-primary mb-1 text-lg font-bold'>
                  Miscellaneous
                </h2>
                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                  {renderEditableField('Notes', 'notes', 'text')}
                </div>
              </div>
            </div>
          </Tab.Panel>
          {/* Add more Tab.Panel for other tabs */}{' '}
          <Tab.Panel>
            <div className='active pt-5'>
              <div className='mb-4 flex items-center justify-between'>
                <h2 className='text-primary text-lg font-bold'>
                  Family Members
                </h2>
                <button
                  type='button'
                  className='btn btn-primary flex items-center gap-2'
                  onClick={handleAddFamilyMember}
                >
                  <IconPlus className='h-4 w-4' />
                  Add Family Member
                </button>
              </div>
              <FamilyMembersTable familyMembers={familyMembers} />
            </div>
          </Tab.Panel>
        </Tab.Panels>
      </Tab.Group>

      {/* Modal */}
      <ModalFamilyMember
        modal={modalFamilyMember}
        modalSetter={setModalFamilyMember}
        employeePkid={data.pkid}
        editData={editFamilyMember}
        onSuccess={handleModalSuccess}
      />
    </div>
  );
};

export default EmployeeDetailComponent;
