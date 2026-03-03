'use client';

import Cookies from 'js-cookie';
import React, { useEffect, useState } from 'react';

import { useGetBPJSByEmployee } from '@/hooks/hrm/bpjs/useGetBPJSByEmployee';
import { useGetAllEmployee } from '@/hooks/hrm/employee/useGetAllEmployee';

import { AssignBPJSProperty } from '@/helpers/utils/hrm/bpjs';

import AssignBPJSModal from './_components/assign-bpjs-modal';
import BPJSTable from './_components/bpjs-table';

interface Employee {
  pkid: string;
  fullname: string;
  [key: string]: unknown;
}

const ComponentsBpjs = () => {
  const { data: employeeData } = useGetAllEmployee();
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const {
    data: employeeBPJS,
    refetch: refetchBPJS,
    isLoading: isLoadingBPJS,
  } = useGetBPJSByEmployee(selectedEmployee ?? '');
  const [assignModalOpen, setAssignModalOpen] = useState(false);

  // Set router cookie for HRM authentication
  useEffect(() => {
    Cookies.set('router', 'erp_hrm:bpjs');
  }, []);

  const employees: Employee[] = employeeData?.data || [];
  const bpjsList: AssignBPJSProperty[] = employeeBPJS || [];

  return (
    <div className='space-y-5'>
      <div className='flex items-center gap-4'>
        <label>Pilih Karyawan:</label>
        <select
          className='border rounded px-2 py-1'
          value={selectedEmployee ?? ''}
          onChange={e => setSelectedEmployee(e.target.value)}
        >
          <option value=''>-- Pilih --</option>
          {employees.map(emp => (
            <option key={emp.pkid} value={emp.pkid}>
              {emp.fullname}
            </option>
          ))}
        </select>
        <button
          type='button'
          className='btn btn-primary'
          onClick={() => setAssignModalOpen(true)}
          disabled={!selectedEmployee}
        >
          Assign BPJS
        </button>
      </div>
      <AssignBPJSModal
        open={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        employeePkid={selectedEmployee ?? ''}
        initialBPJS={bpjsList}
        onSuccess={refetchBPJS}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <BPJSTable
          selectedEmployee={selectedEmployee}
          bpjsList={bpjsList}
          isLoadingBPJS={isLoadingBPJS}
          refetchBPJS={refetchBPJS}
        />
      </div>
    </div>
  );
};

export default ComponentsBpjs;
