export enum Router {
  /** HRM **/
  // HRM Module Recruitment
  HRM_RECRUITMENT_REQUEST = 'recruitment_request',
  HRM_EMPLOYEE = 'employee',
  HRM_LEAVE_REQUEST = 'leave_request',
  HRM_TRANSFER_REQUEST = 'transfer_request',
  HRM_TRAINING = 'training',
  HRM_WORKFLOW = 'workflow',

  // HRM Module Information Manegement
  HRM_DEPARTMENT = 'department',
  HRM_POSITION = 'position',
  HRM_INSURANCE = 'asuransi',
  HRM_CHARITY = 'amal',
  // HRM Module Work Time
  HRM_PRESENCE_WHITE = 'presence_white',
  HRM_PRESENCE_BLUE_OPERATIONAL = 'presence_blue',
  HRM_HOLIDAY_SCHEDULE = 'day_off',
  HRM_OVERTIME_PENALTY_CONFIGURATION = 'configuration',
  HRM_WORK_SHIFT = 'work_shift',
  // HRM Module Payroll
  HRM_PAYROLL_CALCULATOR = 'calculator',
  HRM_WHITE_COLLAR_PAYROLL_CLASS = 'white_payroll',
  HRM_ALLOWANCE = 'allowance',
  HRM_REDUCTION_NAMES = 'reduction_name',
  HRM_BPJS = 'salary_percentage',
  HRM_WHITE_COLLAR_SALARY_SLIP = 'white_salary_slip',
  HRM_BLUE_COLLAR_SALARY_SLIP = 'blue_salary_slip',
  // HRM Module Taxation
  HRM_SKPT = 'ptkp',
  HRM_PPH = 'ter_pph',
  HRM_PKP = 'pkp',
  HRM_WHITE_COLLAR_WITHOLD_CERTIFICATE = 'bukpot',
  HRM_BLUE_COLLAR_WITHOLD_CERTIFICATE = 'bukpot_blue',
  /** **/

  /** SCHEDULING **/
  SCHEDULING_MANUFACTURE_SCHEDULE = 'manufacture_schedule',
  /** **/

  /** POS **/
  POS_MAIN = 'pos_main',
  POS_HISTORY = 'pos_history',
  /** **/
}
