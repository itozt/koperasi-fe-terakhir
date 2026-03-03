import { Dialog, Transition } from '@headlessui/react';
import React, { Fragment, useEffect, useState } from 'react';
import Flatpickr from 'react-flatpickr';
import Select from 'react-select';
import Swal from 'sweetalert2';

import { useCreateFamilyMember } from '@/hooks/hrm/family_member/useCreateFamilyMember';
import { useUpdateFamilyMember } from '@/hooks/hrm/family_member/useUpdateFamilyMember';

import {
  familyMemberInitialState,
  FamilyMemberProperty,
} from '@/helpers/utils/hrm/familymember';

interface IModalFamilyMember {
  modal: boolean;
  modalSetter: (value: boolean) => void;
  employeePkid: number;
  editData?: FamilyMemberProperty | null;
  onSuccess?: () => void;
}

const ModalFamilyMember = ({
  modal,
  modalSetter,
  employeePkid,
  editData,
  onSuccess,
}: IModalFamilyMember) => {
  const { mutateAsync: createFamilyMember } = useCreateFamilyMember();
  const { mutateAsync: updateFamilyMember } = useUpdateFamilyMember();

  const [form, setForm] = useState<FamilyMemberProperty>(
    familyMemberInitialState,
  );
  const [emptyField, setEmptyField] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const isEdit = editData !== null && editData !== undefined;
  // Form options
  const relationshipTypeOptions = [
    { value: 'SPOUSE', label: 'Spouse' },
    { value: 'CHILD', label: 'Child' },
    { value: 'PARENT', label: 'Parent' },
    { value: 'SIBLING', label: 'Sibling' },
    { value: 'OTHER', label: 'Other' },
  ];

  // RelationshipDetail enum-like options mapped by relationship type
  const relationshipDetailOptions = {
    SPOUSE: [
      { value: 'HUSBAND', label: 'Husband' },
      { value: 'WIFE', label: 'Wife' },
    ],
    CHILD: [
      { value: 'BIOLOGICAL_CHILD', label: 'Biological Child' },
      { value: 'ADOPTED_CHILD', label: 'Adopted Child' },
      { value: 'STEPCHILD', label: 'Stepchild' },
      { value: 'FOSTER_CHILD', label: 'Foster Child' },
      { value: 'SON', label: 'Son' },
      { value: 'DAUGHTER', label: 'Daughter' },
      { value: 'ELDEST_CHILD', label: 'Eldest Child' },
      { value: 'YOUNGEST_CHILD', label: 'Youngest Child' },
    ],
    PARENT: [
      { value: 'FATHER', label: 'Father' },
      { value: 'MOTHER', label: 'Mother' },
      { value: 'STEPFATHER', label: 'Stepfather' },
      { value: 'STEPMOTHER', label: 'Stepmother' },
      { value: 'FATHER_IN_LAW', label: 'Father-in-law' },
      { value: 'MOTHER_IN_LAW', label: 'Mother-in-law' },
      { value: 'ADOPTIVE_FATHER', label: 'Adoptive Father' },
      { value: 'ADOPTIVE_MOTHER', label: 'Adoptive Mother' },
    ],
    SIBLING: [
      { value: 'BROTHER', label: 'Brother' },
      { value: 'SISTER', label: 'Sister' },
      { value: 'OLDER_BROTHER', label: 'Older Brother' },
      { value: 'OLDER_SISTER', label: 'Older Sister' },
      { value: 'YOUNGER_BROTHER', label: 'Younger Brother' },
      { value: 'YOUNGER_SISTER', label: 'Younger Sister' },
      { value: 'HALF_BROTHER', label: 'Half Brother' },
      { value: 'HALF_SISTER', label: 'Half Sister' },
      { value: 'STEPBROTHER', label: 'Stepbrother' },
      { value: 'STEPSISTER', label: 'Stepsister' },
      { value: 'BROTHER_IN_LAW', label: 'Brother-in-law' },
      { value: 'SISTER_IN_LAW', label: 'Sister-in-law' },
    ],
    OTHER: [
      { value: 'GRANDPARENT', label: 'Grandparent' },
      { value: 'GRANDFATHER', label: 'Grandfather' },
      { value: 'GRANDMOTHER', label: 'Grandmother' },
      { value: 'GRANDCHILD', label: 'Grandchild' },
      { value: 'GRANDSON', label: 'Grandson' },
      { value: 'GRANDDAUGHTER', label: 'Granddaughter' },
      { value: 'UNCLE', label: 'Uncle' },
      { value: 'AUNT', label: 'Aunt' },
      { value: 'NEPHEW', label: 'Nephew' },
      { value: 'NIECE', label: 'Niece' },
      { value: 'COUSIN', label: 'Cousin' },
      { value: 'GUARDIAN', label: 'Guardian' },
      { value: 'WARD', label: 'Ward' },
    ],
  };

  const genderOptions = [
    { value: 'MALE', label: 'Male' },
    { value: 'FEMALE', label: 'Female' },
  ];

  const maritalStatusOptions = [
    { value: 'SINGLE', label: 'Single' },
    { value: 'MARRIED', label: 'Married' },
    { value: 'DIVORCED', label: 'Divorced' },
    { value: 'WIDOWED', label: 'Widowed' },
  ];

  const educationLevelOptions = [
    { value: 'SD', label: 'Elementary School' },
    { value: 'SMP', label: 'Junior High School' },
    { value: 'SMA/SMK', label: 'Senior High School/Vocational' },
    { value: 'D3', label: 'Diploma 3' },
    { value: 'S1', label: 'Bachelor Degree' },
    { value: 'S2', label: 'Master Degree' },
    { value: 'S3', label: 'Doctoral Degree' },
  ];

  const employmentStatusOptions = [
    { value: 'EMPLOYED', label: 'Employed' },
    { value: 'UNEMPLOYED', label: 'Unemployed' },
    { value: 'STUDENT', label: 'Student' },
    { value: 'RETIRED', label: 'Retired' },
    { value: 'OTHER', label: 'Other' },
  ];

  const statusOptions = [
    { value: 'ACTIVE', label: 'Active' },
    { value: 'INACTIVE', label: 'Inactive' },
  ];

  useEffect(() => {
    if (modal) {
      if (isEdit && editData) {
        setForm({
          ...editData,
          birth_date: editData.birth_date || '',
          tax_effectiveness_date: editData.tax_effectiveness_date || null,
          tax_end_date: editData.tax_end_date || null,
        });
      } else {
        setForm({
          ...familyMemberInitialState,
          employee_pkid: employeePkid,
          status: 'ACTIVE',
        });
      }
      setEmptyField([]);
    }
  }, [modal, isEdit, editData, employeePkid]);

  const handleOnChange = (
    value: string | number | Date | boolean | null,
    key: string,
  ) => {
    setForm({ ...form, [key]: value });
    if (emptyField.includes(key)) {
      setEmptyField(emptyField.filter(field => field !== key));
    }
  };

  const handleSelectChange = (
    selectedOption: { value: string; label: string } | null,
    key: string,
  ) => {
    const value = selectedOption ? selectedOption.value : '';
    handleOnChange(value, key);
  };

  const mandatoryValidation = () => {
    const temp: string[] = [];
    const requiredFields = [
      'name',
      'relationship_type',
      'gender',
      'birth_date',
      'employment_status',
      'status',
    ];

    requiredFields.forEach(field => {
      if (!form[field as keyof FamilyMemberProperty]) {
        temp.push(field);
      }
    });

    setEmptyField(temp);
    return temp.length === 0;
  };

  const handleSubmit = async () => {
    if (!mandatoryValidation()) {
      await Swal.fire('Error!', 'Please fill all required fields.', 'error');
      return;
    }

    setLoading(true);
    try {
      if (isEdit && editData) {
        await updateFamilyMember({
          pkid: editData.pkid,
          data: {
            ...form,
            employee_pkid: employeePkid,
          },
        });
        await Swal.fire(
          'Success!',
          'Family member updated successfully.',
          'success',
        );
      } else {
        await createFamilyMember({
          ...form,
          employee_pkid: employeePkid,
        });
        await Swal.fire(
          'Success!',
          'Family member created successfully.',
          'success',
        );
      }

      modalSetter(false);
      if (onSuccess) onSuccess();
    } catch {
      await Swal.fire(
        'Error!',
        'An error occurred while saving family member.',
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    modalSetter(false);
    setForm(familyMemberInitialState);
    setEmptyField([]);
  };

  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={() => modalSetter(false)}>
        <Transition.Child
          as={Fragment}
          enter='ease-out duration-300'
          enterFrom='opacity-0'
          enterTo='opacity-100'
          leave='ease-in duration-200'
          leaveFrom='opacity-100'
          leaveTo='opacity-0'
        >
          <div className='fixed inset-0 bg-[black]/60' />
        </Transition.Child>
        <div className='fixed inset-0 overflow-y-auto'>
          <div className='flex min-h-full items-center justify-center px-4 py-8'>
            <Transition.Child
              as={Fragment}
              enter='ease-out duration-300'
              enterFrom='opacity-0 scale-95'
              enterTo='opacity-100 scale-100'
              leave='ease-in duration-200'
              leaveFrom='opacity-100 scale-100'
              leaveTo='opacity-0 scale-95'
            >
              <Dialog.Panel className='panel w-full max-w-4xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
                <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                  <h5 className='text-lg font-bold'>
                    {isEdit ? 'Edit Family Member' : 'Add Family Member'}
                  </h5>
                  <button
                    type='button'
                    className='text-white-dark hover:text-dark'
                    onClick={handleCancel}
                  >
                    ×
                  </button>
                </div>

                <div className='p-5'>
                  <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                    {/* Personal Information */}
                    <div className='col-span-2'>
                      <h6 className='text-md font-semibold mb-3 text-primary'>
                        Personal Information
                      </h6>
                    </div>{' '}
                    <div>
                      <label>Name *</label>
                      <input
                        className={`form-input ${
                          emptyField.includes('name') ? 'border-red-500' : ''
                        }`}
                        type='text'
                        placeholder='Full name'
                        value={form.name}
                        onChange={e => handleOnChange(e.target.value, 'name')}
                      />
                    </div>
                    <div>
                      <label>Code</label>
                      <input
                        className='form-input'
                        type='text'
                        placeholder='Family member code'
                        value={form.code || ''}
                        onChange={e => handleOnChange(e.target.value, 'code')}
                      />
                    </div>
                    <div>
                      <label>NIK</label>
                      <input
                        className='form-input'
                        type='text'
                        placeholder='National ID Number'
                        value={form.nik || ''}
                        onChange={e => handleOnChange(e.target.value, 'nik')}
                      />
                    </div>
                    <div>
                      <label>Relationship Type *</label>
                      <Select
                        className={
                          emptyField.includes('relationship_type')
                            ? 'border-red-500'
                            : ''
                        }
                        options={relationshipTypeOptions}
                        value={
                          relationshipTypeOptions.find(
                            opt => opt.value === form.relationship_type,
                          ) || null
                        }
                        onChange={opt =>
                          handleSelectChange(opt, 'relationship_type')
                        }
                        placeholder='Select relationship type'
                      />
                    </div>{' '}
                    <div>
                      <label>Relationship Detail</label>
                      <Select
                        options={
                          form.relationship_type &&
                          relationshipDetailOptions[
                            form.relationship_type as keyof typeof relationshipDetailOptions
                          ]
                            ? relationshipDetailOptions[
                                form.relationship_type as keyof typeof relationshipDetailOptions
                              ]
                            : []
                        }
                        value={
                          form.relationship_type && form.relationship_detail
                            ? relationshipDetailOptions[
                                form.relationship_type as keyof typeof relationshipDetailOptions
                              ]?.find(
                                opt => opt.value === form.relationship_detail,
                              ) || null
                            : null
                        }
                        onChange={opt =>
                          handleSelectChange(opt, 'relationship_detail')
                        }
                        placeholder={
                          form.relationship_type
                            ? 'Select relationship detail'
                            : 'Select relationship type first'
                        }
                        isDisabled={!form.relationship_type}
                        isClearable
                      />
                    </div>
                    <div>
                      <label>Gender *</label>
                      <Select
                        className={
                          emptyField.includes('gender') ? 'border-red-500' : ''
                        }
                        options={genderOptions}
                        value={
                          genderOptions.find(
                            opt => opt.value === form.gender,
                          ) || null
                        }
                        onChange={opt => handleSelectChange(opt, 'gender')}
                        placeholder='Select gender'
                      />
                    </div>
                    <div>
                      <label>Birth Place</label>
                      <input
                        className='form-input'
                        type='text'
                        placeholder='Place of birth'
                        value={form.birth_place || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'birth_place')
                        }
                      />
                    </div>
                    <div>
                      <label>Birth Date *</label>
                      <Flatpickr
                        className={`form-input ${
                          emptyField.includes('birth_date')
                            ? 'border-red-500'
                            : ''
                        }`}
                        value={
                          form.birth_date
                            ? new Date(form.birth_date)
                            : undefined
                        }
                        onChange={date => handleOnChange(date[0], 'birth_date')}
                        options={{ dateFormat: 'Y-m-d' }}
                      />
                    </div>
                    <div>
                      <label>Marital Status</label>
                      <Select
                        options={maritalStatusOptions}
                        value={
                          maritalStatusOptions.find(
                            opt => opt.value === form.marital_status,
                          ) || null
                        }
                        onChange={opt =>
                          handleSelectChange(opt, 'marital_status')
                        }
                        placeholder='Select marital status'
                        isClearable
                      />
                    </div>
                    {/* Education & Employment */}
                    <div className='col-span-2 mt-4'>
                      <h6 className='text-md font-semibold mb-3 text-primary'>
                        Education & Employment
                      </h6>
                    </div>
                    <div>
                      <label>Education Level</label>
                      <Select
                        options={educationLevelOptions}
                        value={
                          educationLevelOptions.find(
                            opt => opt.value === form.education_level,
                          ) || null
                        }
                        onChange={opt =>
                          handleSelectChange(opt, 'education_level')
                        }
                        placeholder='Select education level'
                        isClearable
                      />
                    </div>
                    <div>
                      <label>Education Institution</label>
                      <input
                        className='form-input'
                        type='text'
                        placeholder='School/University name'
                        value={form.education_institution || ''}
                        onChange={e =>
                          handleOnChange(
                            e.target.value,
                            'education_institution',
                          )
                        }
                      />
                    </div>
                    <div>
                      <label>Employment Status *</label>
                      <Select
                        className={
                          emptyField.includes('employment_status')
                            ? 'border-red-500'
                            : ''
                        }
                        options={employmentStatusOptions}
                        value={
                          employmentStatusOptions.find(
                            opt => opt.value === form.employment_status,
                          ) || null
                        }
                        onChange={opt =>
                          handleSelectChange(opt, 'employment_status')
                        }
                        placeholder='Select employment status'
                      />
                    </div>
                    <div>
                      <label>Occupation</label>
                      <input
                        className='form-input'
                        type='text'
                        placeholder='Job title/occupation'
                        value={form.occupation || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'occupation')
                        }
                      />
                    </div>
                    <div>
                      <label>Employer</label>
                      <input
                        className='form-input'
                        type='text'
                        placeholder='Company/employer name'
                        value={form.employer || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'employer')
                        }
                      />
                    </div>
                    {/* Tax Information */}
                    <div className='col-span-2 mt-4'>
                      <h6 className='text-md font-semibold mb-3 text-primary'>
                        Tax Information
                      </h6>
                    </div>
                    <div className='flex items-center'>
                      <input
                        type='checkbox'
                        id='is_dependent'
                        checked={form.is_dependent}
                        onChange={e =>
                          handleOnChange(e.target.checked, 'is_dependent')
                        }
                        className='mr-2'
                      />
                      <label htmlFor='is_dependent'>Is Tax Dependent</label>
                    </div>
                    <div>
                      <label>Status *</label>
                      <Select
                        className={
                          emptyField.includes('status') ? 'border-red-500' : ''
                        }
                        options={statusOptions}
                        value={
                          statusOptions.find(
                            opt => opt.value === form.status,
                          ) || null
                        }
                        onChange={opt => handleSelectChange(opt, 'status')}
                        placeholder='Select status'
                      />
                    </div>
                    {form.is_dependent && (
                      <>
                        <div>
                          <label>Tax Effectiveness Date</label>
                          <Flatpickr
                            className='form-input'
                            value={
                              form.tax_effectiveness_date
                                ? new Date(form.tax_effectiveness_date)
                                : undefined
                            }
                            onChange={date =>
                              handleOnChange(date[0], 'tax_effectiveness_date')
                            }
                            options={{ dateFormat: 'Y-m-d' }}
                          />
                        </div>

                        <div>
                          <label>Tax End Date</label>
                          <Flatpickr
                            className='form-input'
                            value={
                              form.tax_end_date
                                ? new Date(form.tax_end_date)
                                : undefined
                            }
                            onChange={date =>
                              handleOnChange(date[0], 'tax_end_date')
                            }
                            options={{ dateFormat: 'Y-m-d' }}
                          />
                        </div>
                      </>
                    )}
                    <div className='col-span-2'>
                      <label>Notes</label>
                      <textarea
                        className='form-textarea'
                        rows={3}
                        placeholder='Additional notes'
                        value={form.notes || ''}
                        onChange={e => handleOnChange(e.target.value, 'notes')}
                      />
                    </div>
                  </div>

                  <div className='mt-8 flex items-center justify-end gap-3'>
                    <button
                      type='button'
                      className='btn btn-outline-danger'
                      onClick={handleCancel}
                      disabled={loading}
                    >
                      Cancel
                    </button>
                    <button
                      type='button'
                      className='btn btn-primary'
                      onClick={handleSubmit}
                      disabled={loading}
                    >
                      {loading ? 'Saving...' : isEdit ? 'Update' : 'Save'}
                    </button>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ModalFamilyMember;
