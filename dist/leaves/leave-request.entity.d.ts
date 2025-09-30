import { Employee } from '../employees/employee.entity';
import { LeaveStatus, LeaveType } from '../common/enums';
import { LeaveApproval } from './leave-approval.entity';
export declare class LeaveRequest {
    id: string;
    employeeId: string;
    employee: Employee;
    leaveType: LeaveType;
    startDate: string;
    endDate: string;
    totalDays: number;
    reason: string;
    status: LeaveStatus;
    appliedAt: Date;
    documents?: string | null;
    approvals: LeaveApproval[];
}
