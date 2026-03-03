import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useState } from 'react';
import { useSelector } from 'react-redux';
import Select from 'react-select';
import Swal from 'sweetalert2';

import { useGetAllDepartment } from '@/hooks/hrm/department/useGetAllDepartment';
import { useGetAllEmployee } from '@/hooks/hrm/employee/useGetAllEmployee';
import { useGetAllPosition } from '@/hooks/hrm/position/useGetAllPosition';
import { useCreateRecruitmentRequest } from '@/hooks/hrm/recruitment_request/useCreateRecruitmentRequest';

import { IRootState } from '@/store';

import { RecruitmentRequestProperty } from '@/helpers/utils/hrm/recruitment_request';

interface IModalRecruitmentRequestProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
}

interface Department {
  pkid: number;
  name: string;
}
interface Position {
  pkid: number;
  name: string;
  department_pkid: number;
  description?: string;
}
interface Employee {
  pkid: number;
  fullname: string;
}

const requestTypeOptions = [
  { value: 'NEW_POSITION', label: 'New Position' },
  { value: 'REPLACEMENT', label: 'Replacement' },
  { value: 'ADDITIONAL', label: 'Additional' },
  { value: 'TEMPORARY', label: 'Temporary' },
];
const employmentTypeOptions = [
  { value: 'PERMANENT', label: 'Permanent' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'PROBATION', label: 'Probation' },
  { value: 'OUTSOURCE', label: 'Outsource' },
  { value: 'INTERN', label: 'Intern' },
];
const priorityLevelOptions = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'URGENT', label: 'Urgent' },
];
const recruitmentSourceOptions = [
  { value: 'INTERNAL', label: 'Internal' },
  { value: 'EXTERNAL', label: 'External' },
  { value: 'BOTH', label: 'Both' },
];
const statusOptions = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'ON_HOLD', label: 'On Hold' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'REJECTED', label: 'Rejected' },
];

const ModalRecruitmentRequest = ({
  modal,
  setModal,
  refetch,
}: IModalRecruitmentRequestProps) => {
  const { data: listEmployee } = useGetAllEmployee();
  const { data: listDepartment } = useGetAllDepartment();
  const { data: listPosition } = useGetAllPosition();
  const { mutateAsync: createRecruitmentRequest } =
    useCreateRecruitmentRequest();
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);

  const [form, setForm] = useState<RecruitmentRequestProperty>({
    code: '',
    position_pkid: '',
    department_pkid: '',
    requester_pkid: pkid || '',
    approver_pkid: '',
    request_type: 'NEW_POSITION',
    employment_type: 'PERMANENT',
    headcount_needed: 1,
    filled_count: 0,
    priority_level: 'MEDIUM',
    expected_start_date: '',
    submission_deadline: '',
    budget_allocation: undefined,
    qualifications: '',
    responsibilities: '',
    requirements: '',
    benefits: '',
    recruitment_source: 'BOTH',
    status: 'DRAFT',
    approval_date: '',
    rejection_reason: '',
    notes: '',
    Position: {
      pkid: null,
      name: null,
      description: null,
    },
  });
  const [emptyField, setEmptyField] = useState<string[]>([]);

  const handleOnChange = (value: string | number | Date, key: string) => {
    setForm({ ...form, [key]: value });
  };

  const mandatoryValidation = () => {
    const requiredFields = [
      'code',
      'position_pkid',
      'department_pkid',
      'requester_pkid',
      'request_type',
      'employment_type',
      'headcount_needed',
      'priority_level',
      'expected_start_date',
      'recruitment_source',
      'status',
    ];
    const missing = requiredFields.filter(
      field =>
        form[field as keyof typeof form] === '' ||
        form[field as keyof typeof form] === null ||
        form[field as keyof typeof form] === undefined,
    );
    setEmptyField(missing);
    return missing.length === 0;
  };

  const handleSubmit = async () => {
    if (!mandatoryValidation()) {
      await Swal.fire({
        title: 'Some Field is Empty',
        text: 'Please fill all mandatory field',
        icon: 'error',
        confirmButtonText: 'Close',
      });
      return;
    }
    try {
      await createRecruitmentRequest({
        ...form,
        headcount_needed: Number(form.headcount_needed),
        filled_count: Number(form.filled_count),
        budget_allocation: form.budget_allocation
          ? Number(form.budget_allocation)
          : null,
        expected_start_date: form.expected_start_date,
        submission_deadline: form.submission_deadline || null,
        approver_pkid: form.approver_pkid || null,
        approval_date: form.approval_date || null,
        rejection_reason: form.rejection_reason || null,
        notes: form.notes || null,
      });
      setModal(false);
      setForm({
        code: '',
        position_pkid: '',
        department_pkid: '',
        requester_pkid: pkid || '',
        approver_pkid: '',
        request_type: 'NEW_POSITION',
        employment_type: 'PERMANENT',
        headcount_needed: 1,
        filled_count: 0,
        priority_level: 'MEDIUM',
        expected_start_date: '',
        submission_deadline: '',
        budget_allocation: undefined,
        qualifications: '',
        responsibilities: '',
        requirements: '',
        benefits: '',
        recruitment_source: 'BOTH',
        status: 'DRAFT',
        approval_date: '',
        rejection_reason: '',
        notes: '',
        Position: {
          pkid: null,
          name: null,
          description: null,
        },
      });
      setEmptyField([]);
      Swal.fire(
        'Saved!',
        'Your recruitment request has been saved.',
        'success',
      ).then(() => {
        refetch();
      });
    } catch {
      await Swal.fire('Error!', 'Something went wrong', 'error');
    }
  };

  const handleCancel = () => {
    setModal(false);
    setForm({
      code: '',
      position_pkid: '',
      department_pkid: '',
      requester_pkid: pkid || '',
      approver_pkid: '',
      request_type: 'NEW_POSITION',
      employment_type: 'PERMANENT',
      headcount_needed: 1,
      filled_count: 0,
      priority_level: 'MEDIUM',
      expected_start_date: '',
      submission_deadline: '',
      budget_allocation: undefined,
      qualifications: '',
      responsibilities: '',
      requirements: '',
      benefits: '',
      recruitment_source: 'BOTH',
      status: 'DRAFT',
      approval_date: '',
      rejection_reason: '',
      notes: '',
      Position: {
        pkid: null,
        name: null,
        description: null,
      },
    });
    setEmptyField([]);
  };

  const filteredPositions =
    form.department_pkid && listPosition
      ? listPosition.data.filter(
          (pos: Position) =>
            String(pos.department_pkid) === String(form.department_pkid),
        )
      : [];

  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={handleCancel}>
        <div className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-5xl overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3'>
                <h5 className='text-lg font-bold'>New Recruitment Request</h5>
                <button onClick={handleCancel} type='button'>
                  <IconX />
                </button>
              </div>
              <div className='p-5'>
                <form
                  onSubmit={e => {
                    e.preventDefault();
                    handleSubmit();
                  }}
                >
                  <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
                    {/* Column 1 */}
                    <div className='space-y-5'>
                      <div>
                        <label>Code *</label>
                        <input
                          className='form-input'
                          value={form.code}
                          onChange={e => handleOnChange(e.target.value, 'code')}
                          style={{
                            borderColor: emptyField.includes('code')
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                      <div>
                        <label>Department *</label>
                        <Select
                          options={
                            listDepartment
                              ? listDepartment.data.map((dept: Department) => ({
                                  value: dept.pkid,
                                  label: dept.name,
                                }))
                              : []
                          }
                          onChange={opt =>
                            handleOnChange(opt?.value || '', 'department_pkid')
                          }
                          value={
                            form.department_pkid
                              ? {
                                  value: form.department_pkid,
                                  label:
                                    listDepartment?.data.find(
                                      (dept: Department) =>
                                        dept.pkid === form.department_pkid,
                                    )?.name || '',
                                }
                              : null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes(
                                'department_pkid',
                              )
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>Position *</label>
                        <Select
                          options={filteredPositions.map((item: Position) => ({
                            value: item.pkid,
                            label: item.name,
                          }))}
                          onChange={opt =>
                            handleOnChange(opt?.value || '', 'position_pkid')
                          }
                          value={
                            form.position_pkid
                              ? {
                                  value: form.position_pkid,
                                  label:
                                    filteredPositions.find(
                                      (item: Position) =>
                                        item.pkid === form.position_pkid,
                                    )?.name || '',
                                }
                              : null
                          }
                          isDisabled={!form.department_pkid}
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes('position_pkid')
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>Requester *</label>
                        <Select
                          options={
                            listEmployee
                              ? listEmployee.data.map((emp: Employee) => ({
                                  value: emp.pkid,
                                  label: emp.fullname,
                                }))
                              : []
                          }
                          onChange={opt =>
                            handleOnChange(opt?.value || '', 'requester_pkid')
                          }
                          value={
                            form.requester_pkid
                              ? {
                                  value: form.requester_pkid,
                                  label:
                                    listEmployee?.data.find(
                                      (emp: Employee) =>
                                        emp.pkid === form.requester_pkid,
                                    )?.fullname || '',
                                }
                              : null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes('requester_pkid')
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>Approver</label>
                        <input
                          className='form-input'
                          value={form.approver_pkid || ''}
                          onChange={e =>
                            handleOnChange(e.target.value, 'approver_pkid')
                          }
                        />
                      </div>
                    </div>
                    {/* Column 2 */}
                    <div className='space-y-5'>
                      <div>
                        <label>Request Type *</label>
                        <Select
                          options={requestTypeOptions}
                          onChange={opt =>
                            handleOnChange(opt?.value || '', 'request_type')
                          }
                          value={
                            requestTypeOptions.find(
                              opt => opt.value === form.request_type,
                            ) || null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes('request_type')
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>Employment Type *</label>
                        <Select
                          options={employmentTypeOptions}
                          onChange={opt =>
                            handleOnChange(opt?.value || '', 'employment_type')
                          }
                          value={
                            employmentTypeOptions.find(
                              opt => opt.value === form.employment_type,
                            ) || null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes(
                                'employment_type',
                              )
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>Headcount Needed *</label>
                        <input
                          type='number'
                          className='form-input'
                          value={form.headcount_needed}
                          onChange={e =>
                            handleOnChange(
                              Number(e.target.value),
                              'headcount_needed',
                            )
                          }
                          style={{
                            borderColor: emptyField.includes('headcount_needed')
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                      <div>
                        <label>Filled Count</label>
                        <input
                          type='number'
                          className='form-input'
                          value={form.filled_count}
                          onChange={e =>
                            handleOnChange(
                              Number(e.target.value),
                              'filled_count',
                            )
                          }
                        />
                      </div>
                      <div>
                        <label>Priority Level *</label>
                        <Select
                          options={priorityLevelOptions}
                          onChange={opt =>
                            handleOnChange(opt?.value || '', 'priority_level')
                          }
                          value={
                            priorityLevelOptions.find(
                              opt => opt.value === form.priority_level,
                            ) || null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes('priority_level')
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>Expected Start Date *</label>
                        <input
                          type='date'
                          className='form-input'
                          value={form.expected_start_date}
                          onChange={e =>
                            handleOnChange(
                              e.target.value,
                              'expected_start_date',
                            )
                          }
                          style={{
                            borderColor: emptyField.includes(
                              'expected_start_date',
                            )
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                      <div>
                        <label>Submission Deadline</label>
                        <input
                          type='date'
                          className='form-input'
                          value={form.submission_deadline || ''}
                          onChange={e =>
                            handleOnChange(
                              e.target.value,
                              'submission_deadline',
                            )
                          }
                        />
                      </div>
                      <div>
                        <label>Budget Allocation</label>
                        <input
                          type='number'
                          className='form-input'
                          value={form.budget_allocation || ''}
                          onChange={e =>
                            handleOnChange(e.target.value, 'budget_allocation')
                          }
                        />
                      </div>
                    </div>
                    {/* Column 3 */}
                    <div className='space-y-5'>
                      <div>
                        <label>Qualifications</label>
                        <textarea
                          className='form-input'
                          value={form.qualifications || ''}
                          onChange={e =>
                            handleOnChange(e.target.value, 'qualifications')
                          }
                        />
                      </div>
                      <div>
                        <label>Responsibilities</label>
                        <textarea
                          className='form-input'
                          value={form.responsibilities || ''}
                          onChange={e =>
                            handleOnChange(e.target.value, 'responsibilities')
                          }
                        />
                      </div>
                      <div>
                        <label>Requirements</label>
                        <textarea
                          className='form-input'
                          value={form.requirements || ''}
                          onChange={e =>
                            handleOnChange(e.target.value, 'requirements')
                          }
                        />
                      </div>
                      <div>
                        <label>Benefits</label>
                        <textarea
                          className='form-input'
                          value={form.benefits || ''}
                          onChange={e =>
                            handleOnChange(e.target.value, 'benefits')
                          }
                        />
                      </div>
                      <div>
                        <label>Recruitment Source *</label>
                        <Select
                          options={recruitmentSourceOptions}
                          onChange={opt =>
                            handleOnChange(
                              opt?.value || '',
                              'recruitment_source',
                            )
                          }
                          value={
                            recruitmentSourceOptions.find(
                              opt => opt.value === form.recruitment_source,
                            ) || null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes(
                                'recruitment_source',
                              )
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>Status *</label>
                        <Select
                          options={statusOptions}
                          onChange={opt =>
                            handleOnChange(opt?.value || '', 'status')
                          }
                          value={
                            statusOptions.find(
                              opt => opt.value === form.status,
                            ) || null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes('status')
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>Approval Date</label>
                        <input
                          type='date'
                          className='form-input'
                          value={form.approval_date || ''}
                          onChange={e =>
                            handleOnChange(e.target.value, 'approval_date')
                          }
                        />
                      </div>
                      <div>
                        <label>Rejection Reason</label>
                        <textarea
                          className='form-input'
                          value={form.rejection_reason || ''}
                          onChange={e =>
                            handleOnChange(e.target.value, 'rejection_reason')
                          }
                        />
                      </div>
                      <div>
                        <label>Notes</label>
                        <textarea
                          className='form-input'
                          value={form.notes || ''}
                          onChange={e =>
                            handleOnChange(e.target.value, 'notes')
                          }
                        />
                      </div>
                    </div>
                  </div>
                  <div className='mt-8 flex items-center justify-end'>
                    <button
                      onClick={handleCancel}
                      type='button'
                      className='btn btn-outline-danger'
                    >
                      Discard
                    </button>
                    <button type='submit' className='btn btn-primary ml-4'>
                      Save
                    </button>
                  </div>
                </form>
              </div>
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};
export default ModalRecruitmentRequest;
