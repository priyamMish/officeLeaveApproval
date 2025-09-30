import { UserRole } from '../common/enums';
import { LeaveRequest } from '../leaves/leave-request.entity';
export declare class Employee {
    id: string;
    employeeCode: string;
    name: string;
    email: string;
    passwordHash?: string | null;
    department: string;
    role: UserRole;
    reportingManagerId?: string;
    reportingManager?: Employee | null;
    directReports: Employee[];
    joinDate: string;
    isActive: boolean;
    leaveRequests: LeaveRequest[];
}
