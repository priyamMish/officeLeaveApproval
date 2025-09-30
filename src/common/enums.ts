export enum UserRole {
  EMPLOYEE = 'employee',
  REPORTING_MANAGER = 'reporting_manager',
  HR_MANAGER = 'hr_manager',
  ADMIN = 'admin',
}

export enum LeaveType {
  CASUAL = 'casual',
  SICK = 'sick',
  VACATION = 'vacation',
  MATERNITY = 'maternity',
}

export enum LeaveStatus {
  PENDING = 'pending',
  PENDING_HR = 'pending_hr',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export enum ApproverType {
  REPORTING_MANAGER = 'reporting_manager',
  HR_MANAGER = 'hr_manager',
}

export enum ApprovalAction {
  APPROVE = 'approve',
  REJECT = 'reject',
}

export enum WorkflowStage {
  PENDING_RM = 'pending_rm',
  PENDING_HR = 'pending_hr',
  COMPLETED = 'completed',
}


