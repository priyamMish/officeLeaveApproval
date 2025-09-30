import { Repository } from 'typeorm';
import { LeaveRequest } from './leave-request.entity';
import { LeaveApproval } from './leave-approval.entity';
import { LeaveWorkflow } from './leave-workflow.entity';
import { LeaveBalance } from './leave-balance.entity';
import { ApproverType, LeaveType } from '../common/enums';
import { EmployeesService } from '../employees/employees.service';
export declare class LeavesService {
    private readonly leaveRepo;
    private readonly approvalRepo;
    private readonly workflowRepo;
    private readonly balanceRepo;
    private readonly employeesService;
    constructor(leaveRepo: Repository<LeaveRequest>, approvalRepo: Repository<LeaveApproval>, workflowRepo: Repository<LeaveWorkflow>, balanceRepo: Repository<LeaveBalance>, employeesService: EmployeesService);
    applyLeave(employeeId: string, dto: {
        leaveType: LeaveType;
        startDate: string;
        endDate: string;
        totalDays: number;
        reason: string;
        documents?: string | null;
    }): Promise<LeaveRequest>;
    validateNewLeave(employeeId: string, dto: {
        leaveType: LeaveType;
        startDate: string;
        endDate: string;
        totalDays: number;
    }): Promise<void>;
    listMyLeaves(employeeId: string): Promise<LeaveRequest[]>;
    getLeave(id: string, employeeId?: string): Promise<LeaveRequest>;
    cancelLeave(id: string, employeeId: string): Promise<LeaveRequest>;
    updateDraft(id: string, employeeId: string, dto: Partial<{
        leaveType: LeaveType;
        startDate: string;
        endDate: string;
        totalDays: number;
        reason: string;
        documents?: string | null;
    }>): Promise<LeaveRequest>;
    approveLeave(leaveId: string, approverId: string, approverType: ApproverType, comments?: string): Promise<LeaveRequest>;
    getPendingForApprover(approverId: string, approverRole: 'reporting_manager' | 'hr_manager'): Promise<LeaveRequest[]>;
    getLeaveBalance(employeeId: string, year: number): Promise<any>;
    private validateLeaveBalanceForApproval;
    rejectLeave(leaveId: string, approverId: string, approverType: ApproverType, comments?: string): Promise<LeaveRequest>;
    getApprovalHistory(leaveId: string): Promise<{
        leaveRequest: LeaveRequest;
        approvals: LeaveApproval[];
    }>;
}
