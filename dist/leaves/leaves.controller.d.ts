import { LeavesService } from './leaves.service';
import { LeaveType, ApproverType } from '../common/enums';
export declare class LeavesController {
    private readonly leavesService;
    constructor(leavesService: LeavesService);
    apply(user: any, body: {
        leaveType: LeaveType;
        startDate: string;
        endDate: string;
        totalDays: number;
        reason: string;
        documents?: string | null;
    }): Promise<import("./leave-request.entity").LeaveRequest>;
    myLeaves(user: any): Promise<import("./leave-request.entity").LeaveRequest[]>;
    get(id: string): Promise<import("./leave-request.entity").LeaveRequest>;
    updateDraft(id: string, user: any, body: {
        leaveType?: LeaveType;
        startDate?: string;
        endDate?: string;
        totalDays?: number;
        reason?: string;
        documents?: string | null;
    }): Promise<import("./leave-request.entity").LeaveRequest>;
    cancel(id: string, user: any): Promise<import("./leave-request.entity").LeaveRequest>;
    approve(id: string, user: any, body: {
        approverType: ApproverType;
        comments?: string;
    }): Promise<import("./leave-request.entity").LeaveRequest>;
    reject(id: string, user: any, body: {
        approverType: ApproverType;
        comments?: string;
    }): Promise<import("./leave-request.entity").LeaveRequest>;
    history(id: string): Promise<{
        leaveRequest: import("./leave-request.entity").LeaveRequest;
        approvals: import("./leave-approval.entity").LeaveApproval[];
    }>;
    getBalance(user: any): Promise<any>;
}
