import { LeaveRequest } from './leave-request.entity';
import { WorkflowStage } from '../common/enums';
export declare class LeaveWorkflow {
    id: string;
    leaveRequestId: string;
    leaveRequest: LeaveRequest;
    reportingManagerApproval: boolean;
    hrManagerApproval: boolean;
    currentStage: WorkflowStage;
    createdAt: Date;
}
