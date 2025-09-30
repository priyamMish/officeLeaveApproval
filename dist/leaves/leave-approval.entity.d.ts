import { LeaveRequest } from './leave-request.entity';
import { ApprovalAction, ApproverType } from '../common/enums';
import { Employee } from '../employees/employee.entity';
export declare class LeaveApproval {
    id: string;
    leaveRequestId: string;
    leaveRequest: LeaveRequest;
    approverId: string;
    approver: Employee;
    approverType: ApproverType;
    action: ApprovalAction;
    comments: string | null;
    timestamp: Date;
}
