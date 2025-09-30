import { LeaveType } from '../common/enums';
export declare class LeaveBalance {
    id: string;
    employeeId: string;
    leaveType: LeaveType;
    year: number;
    total: number;
    used: number;
}
