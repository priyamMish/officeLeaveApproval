import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LeaveRequest } from './leave-request.entity';
import { LeaveApproval } from './leave-approval.entity';
import { LeaveWorkflow } from './leave-workflow.entity';
import { LeaveBalance } from './leave-balance.entity';
import { ApprovalAction, ApproverType, LeaveStatus, LeaveType, WorkflowStage, UserRole } from '../common/enums';
import { EmployeesService } from '../employees/employees.service';

@Injectable()
export class LeavesService {
  constructor(
    @InjectRepository(LeaveRequest)
    private readonly leaveRepo: Repository<LeaveRequest>,
    @InjectRepository(LeaveApproval)
    private readonly approvalRepo: Repository<LeaveApproval>,
    @InjectRepository(LeaveWorkflow)
    private readonly workflowRepo: Repository<LeaveWorkflow>,
    @InjectRepository(LeaveBalance)
    private readonly balanceRepo: Repository<LeaveBalance>,
    private readonly employeesService: EmployeesService,
  ) {}

  async applyLeave(employeeId: string, dto: {
    leaveType: LeaveType;
    startDate: string;
    endDate: string;
    totalDays: number;
    reason: string;
    documents?: string | null;
  }) {
    await this.validateNewLeave(employeeId, dto);

    const leave = this.leaveRepo.create({
      employeeId,
      leaveType: dto.leaveType,
      startDate: dto.startDate,
      endDate: dto.endDate,
      totalDays: dto.totalDays,
      reason: dto.reason,
      documents: dto.documents ?? null,
      status: LeaveStatus.PENDING,
    });
    const saved = await this.leaveRepo.save(leave);
    const workflow = this.workflowRepo.create({ leaveRequestId: saved.id, currentStage: WorkflowStage.PENDING_RM });
    await this.workflowRepo.save(workflow);
    return saved;
  }

  async validateNewLeave(employeeId: string, dto: { leaveType: LeaveType; startDate: string; endDate: string; totalDays: number; }) {
    const start = new Date(dto.startDate);
    const end = new Date(dto.endDate);
    const today = new Date();
    today.setHours(0,0,0,0);
    if (end < start) throw new BadRequestException('endDate must be on/after startDate');
    if (start < today) throw new BadRequestException('Cannot apply for past dates');

    if (dto.leaveType === LeaveType.CASUAL) {
      const diffDays = Math.ceil((start.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays < 1) throw new BadRequestException('Casual leave requires at least 1 day notice');
    }

    if (dto.leaveType === LeaveType.SICK && dto.totalDays > 3 && !dto['documents']) {
      throw new BadRequestException('Medical certificate required for sick leave > 3 days');
    }

    // Weekend-only restriction: must include at least one weekday
    let hasWeekday = false;
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const day = d.getDay(); // 0 Sun, 6 Sat
      if (day !== 0 && day !== 6) {
        hasWeekday = true;
        break;
      }
    }
    if (!hasWeekday) throw new BadRequestException('Weekend-only leave not allowed');

    // TODO: Weekend-only period restriction; Holiday calendar optional
    // Overlapping leaves check
    const overlap = await this.leaveRepo.createQueryBuilder('l')
      .where('l.employeeId = :employeeId', { employeeId })
      .andWhere('l.status IN (:...statuses)', { statuses: [LeaveStatus.PENDING, LeaveStatus.PENDING_HR, LeaveStatus.APPROVED] })
      .andWhere('NOT (l.endDate < :start OR l.startDate > :end)', { start: dto.startDate, end: dto.endDate })
      .getExists();
    if (overlap) throw new BadRequestException('Overlapping leave request exists');
  }

  async listMyLeaves(employeeId: string) {
    return this.leaveRepo.find({ where: { employeeId }, order: { appliedAt: 'DESC' } });
  }

  async getLeave(id: string, employeeId?: string) {
    const leave = await this.leaveRepo.findOne({ where: { id } });
    if (!leave) throw new NotFoundException('Leave not found');
    if (employeeId && leave.employeeId !== employeeId) throw new NotFoundException('Leave not found');
    return leave;
  }

  async cancelLeave(id: string, employeeId: string) {
    const leave = await this.getLeave(id, employeeId);
    if (![LeaveStatus.PENDING, LeaveStatus.PENDING_HR].includes(leave.status)) {
      throw new BadRequestException('Only pending leaves can be cancelled');
    }
    leave.status = LeaveStatus.REJECTED;
    return this.leaveRepo.save(leave);
  }

  async updateDraft(
    id: string,
    employeeId: string,
    dto: Partial<{ leaveType: LeaveType; startDate: string; endDate: string; totalDays: number; reason: string; documents?: string | null }>,
  ) {
    const leave = await this.getLeave(id, employeeId);
    if (leave.status !== LeaveStatus.PENDING) throw new BadRequestException('Only pending leaves can be updated');
    const updated = { ...leave, ...dto } as LeaveRequest;
    await this.validateNewLeave(employeeId, {
      leaveType: updated.leaveType,
      startDate: updated.startDate,
      endDate: updated.endDate,
      totalDays: updated.totalDays,
    } as any);
    Object.assign(leave, dto);
    return this.leaveRepo.save(leave);
  }

  async approveLeave(leaveId: string, approverId: string, approverType: ApproverType, comments?: string) {
    const leave = await this.getLeave(leaveId);
    const approver = await this.employeesService.getOrFail(approverId);

    if (leave.employeeId === approverId) throw new BadRequestException('Self-approval is not allowed');

    const workflow = await this.workflowRepo.findOne({ where: { leaveRequestId: leaveId } });
    if (!workflow) throw new NotFoundException('Workflow not found');

    if (approverType === ApproverType.REPORTING_MANAGER) {
      if (approver.role !== UserRole.REPORTING_MANAGER) throw new BadRequestException('Approver must be a reporting manager');
      if (workflow.currentStage !== WorkflowStage.PENDING_RM) throw new BadRequestException('RM approval not expected at this stage');
      workflow.reportingManagerApproval = true;
      workflow.currentStage = WorkflowStage.PENDING_HR;
      leave.status = LeaveStatus.PENDING_HR;
    } else if (approverType === ApproverType.HR_MANAGER) {
      if (approver.role !== UserRole.HR_MANAGER) throw new BadRequestException('Approver must be an HR manager');
      if (workflow.currentStage !== WorkflowStage.PENDING_HR) throw new BadRequestException('HR approval not expected at this stage');
      // Validate balance before final approval
      await this.validateLeaveBalanceForApproval(leave);
      const rmApproval = await this.approvalRepo.findOne({ where: { leaveRequestId: leaveId, approverType: ApproverType.REPORTING_MANAGER, action: ApprovalAction.APPROVE } });
      if (rmApproval && rmApproval.approverId === approverId) {
        throw new BadRequestException('Unique approvers required: HR cannot be the same as RM');
      }
      workflow.hrManagerApproval = true;
      workflow.currentStage = WorkflowStage.COMPLETED;
      leave.status = LeaveStatus.APPROVED;
    } else {
      throw new BadRequestException('Invalid approver type');
    }

    await this.workflowRepo.save(workflow);
    await this.leaveRepo.save(leave);
    const approval = this.approvalRepo.create({ leaveRequestId: leaveId, approverId, approverType, action: ApprovalAction.APPROVE, comments: comments ?? null });
    await this.approvalRepo.save(approval);
    return leave;
  }

  async getPendingForApprover(approverId: string, approverRole: 'reporting_manager' | 'hr_manager') {
    if (approverRole === 'reporting_manager') {
      // Leaves where workflow is pending RM and employee.reportingManagerId = approverId
      return this.leaveRepo
        .createQueryBuilder('l')
        .innerJoin(LeaveWorkflow, 'w', 'w.leaveRequestId = l.id AND w.currentStage = :stage', { stage: WorkflowStage.PENDING_RM })
        .innerJoin('l.employee', 'e')
        .where('e.reportingManagerId = :approverId', { approverId })
        .orderBy('l.appliedAt', 'ASC')
        .getMany();
    }
    // HR
    return this.leaveRepo
      .createQueryBuilder('l')
      .innerJoin(LeaveWorkflow, 'w', 'w.leaveRequestId = l.id AND w.currentStage = :stage', { stage: WorkflowStage.PENDING_HR })
      .orderBy('l.appliedAt', 'ASC')
      .getMany();
  }

  async getLeaveBalance(employeeId: string, year: number) {
    const quotas: Record<LeaveType, number> = {
      [LeaveType.CASUAL]: 12,
      [LeaveType.SICK]: 10,
      [LeaveType.VACATION]: 18,
      [LeaveType.MATERNITY]: 180,
    } as any;
    const balances = await this.balanceRepo.find({ where: { employeeId, year } });
    const byType = new Map<LeaveType, LeaveBalance>();
    for (const b of balances) byType.set(b.leaveType, b);
    const response = {
      casualLeave: { total: quotas[LeaveType.CASUAL], used: byType.get(LeaveType.CASUAL)?.used ?? 0, remaining: 0 },
      sickLeave: { total: quotas[LeaveType.SICK], used: byType.get(LeaveType.SICK)?.used ?? 0, remaining: 0 },
      vacationLeave: { total: quotas[LeaveType.VACATION], used: byType.get(LeaveType.VACATION)?.used ?? 0, remaining: 0 },
    } as any;
    response.casualLeave.remaining = response.casualLeave.total - response.casualLeave.used;
    response.sickLeave.remaining = response.sickLeave.total - response.sickLeave.used;
    response.vacationLeave.remaining = response.vacationLeave.total - response.vacationLeave.used;
    return response;
  }

  private async validateLeaveBalanceForApproval(leave: LeaveRequest) {
    const year = new Date(leave.startDate).getFullYear();
    const quotas: Record<LeaveType, number> = {
      [LeaveType.CASUAL]: 12,
      [LeaveType.SICK]: 10,
      [LeaveType.VACATION]: 18,
      [LeaveType.MATERNITY]: 180,
    } as any;
    const total = quotas[leave.leaveType] ?? 0;
    let balance = await this.balanceRepo.findOne({ where: { employeeId: leave.employeeId, leaveType: leave.leaveType, year } });
    if (!balance) {
      balance = this.balanceRepo.create({ employeeId: leave.employeeId, leaveType: leave.leaveType, year, total, used: 0 });
      balance = await this.balanceRepo.save(balance);
    }
    const usedDays = balance.used + leave.totalDays;
    if (usedDays > balance.total) {
      throw new BadRequestException('Insufficient leave balance');
    }
    balance.used = usedDays;
    await this.balanceRepo.save(balance);
  }

  async rejectLeave(leaveId: string, approverId: string, approverType: ApproverType, comments?: string) {
    const leave = await this.getLeave(leaveId);
    const workflow = await this.workflowRepo.findOne({ where: { leaveRequestId: leaveId } });
    if (!workflow) throw new NotFoundException('Workflow not found');

    // Any rejection ends the flow
    leave.status = LeaveStatus.REJECTED;
    workflow.currentStage = WorkflowStage.COMPLETED;
    await this.workflowRepo.save(workflow);
    await this.leaveRepo.save(leave);
    const approval = this.approvalRepo.create({ leaveRequestId: leaveId, approverId, approverType, action: ApprovalAction.REJECT, comments: comments ?? null });
    await this.approvalRepo.save(approval);
    return leave;
  }

  async getApprovalHistory(leaveId: string) {
    const leave = await this.getLeave(leaveId);
    const approvals = await this.approvalRepo.find({ where: { leaveRequestId: leaveId }, order: { timestamp: 'ASC' } });
    return { leaveRequest: leave, approvals };
  }
}


