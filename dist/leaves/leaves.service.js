"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeavesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const leave_request_entity_1 = require("./leave-request.entity");
const leave_approval_entity_1 = require("./leave-approval.entity");
const leave_workflow_entity_1 = require("./leave-workflow.entity");
const leave_balance_entity_1 = require("./leave-balance.entity");
const enums_1 = require("../common/enums");
const employees_service_1 = require("../employees/employees.service");
let LeavesService = class LeavesService {
    leaveRepo;
    approvalRepo;
    workflowRepo;
    balanceRepo;
    employeesService;
    constructor(leaveRepo, approvalRepo, workflowRepo, balanceRepo, employeesService) {
        this.leaveRepo = leaveRepo;
        this.approvalRepo = approvalRepo;
        this.workflowRepo = workflowRepo;
        this.balanceRepo = balanceRepo;
        this.employeesService = employeesService;
    }
    async applyLeave(employeeId, dto) {
        await this.validateNewLeave(employeeId, dto);
        const leave = this.leaveRepo.create({
            employeeId,
            leaveType: dto.leaveType,
            startDate: dto.startDate,
            endDate: dto.endDate,
            totalDays: dto.totalDays,
            reason: dto.reason,
            documents: dto.documents ?? null,
            status: enums_1.LeaveStatus.PENDING,
        });
        const saved = await this.leaveRepo.save(leave);
        const workflow = this.workflowRepo.create({ leaveRequestId: saved.id, currentStage: enums_1.WorkflowStage.PENDING_RM });
        await this.workflowRepo.save(workflow);
        return saved;
    }
    async validateNewLeave(employeeId, dto) {
        const start = new Date(dto.startDate);
        const end = new Date(dto.endDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (end < start)
            throw new common_1.BadRequestException('endDate must be on/after startDate');
        if (start < today)
            throw new common_1.BadRequestException('Cannot apply for past dates');
        if (dto.leaveType === enums_1.LeaveType.CASUAL) {
            const diffDays = Math.ceil((start.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            if (diffDays < 1)
                throw new common_1.BadRequestException('Casual leave requires at least 1 day notice');
        }
        if (dto.leaveType === enums_1.LeaveType.SICK && dto.totalDays > 3 && !dto['documents']) {
            throw new common_1.BadRequestException('Medical certificate required for sick leave > 3 days');
        }
        let hasWeekday = false;
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            const day = d.getDay();
            if (day !== 0 && day !== 6) {
                hasWeekday = true;
                break;
            }
        }
        if (!hasWeekday)
            throw new common_1.BadRequestException('Weekend-only leave not allowed');
        const overlap = await this.leaveRepo.createQueryBuilder('l')
            .where('l.employeeId = :employeeId', { employeeId })
            .andWhere('l.status IN (:...statuses)', { statuses: [enums_1.LeaveStatus.PENDING, enums_1.LeaveStatus.PENDING_HR, enums_1.LeaveStatus.APPROVED] })
            .andWhere('NOT (l.endDate < :start OR l.startDate > :end)', { start: dto.startDate, end: dto.endDate })
            .getExists();
        if (overlap)
            throw new common_1.BadRequestException('Overlapping leave request exists');
    }
    async listMyLeaves(employeeId) {
        return this.leaveRepo.find({ where: { employeeId }, order: { appliedAt: 'DESC' } });
    }
    async getLeave(id, employeeId) {
        const leave = await this.leaveRepo.findOne({ where: { id } });
        if (!leave)
            throw new common_1.NotFoundException('Leave not found');
        if (employeeId && leave.employeeId !== employeeId)
            throw new common_1.NotFoundException('Leave not found');
        return leave;
    }
    async cancelLeave(id, employeeId) {
        const leave = await this.getLeave(id, employeeId);
        if (![enums_1.LeaveStatus.PENDING, enums_1.LeaveStatus.PENDING_HR].includes(leave.status)) {
            throw new common_1.BadRequestException('Only pending leaves can be cancelled');
        }
        leave.status = enums_1.LeaveStatus.REJECTED;
        return this.leaveRepo.save(leave);
    }
    async updateDraft(id, employeeId, dto) {
        const leave = await this.getLeave(id, employeeId);
        if (leave.status !== enums_1.LeaveStatus.PENDING)
            throw new common_1.BadRequestException('Only pending leaves can be updated');
        const updated = { ...leave, ...dto };
        await this.validateNewLeave(employeeId, {
            leaveType: updated.leaveType,
            startDate: updated.startDate,
            endDate: updated.endDate,
            totalDays: updated.totalDays,
        });
        Object.assign(leave, dto);
        return this.leaveRepo.save(leave);
    }
    async approveLeave(leaveId, approverId, approverType, comments) {
        const leave = await this.getLeave(leaveId);
        const approver = await this.employeesService.getOrFail(approverId);
        if (leave.employeeId === approverId)
            throw new common_1.BadRequestException('Self-approval is not allowed');
        const workflow = await this.workflowRepo.findOne({ where: { leaveRequestId: leaveId } });
        if (!workflow)
            throw new common_1.NotFoundException('Workflow not found');
        if (approverType === enums_1.ApproverType.REPORTING_MANAGER) {
            if (approver.role !== enums_1.UserRole.REPORTING_MANAGER)
                throw new common_1.BadRequestException('Approver must be a reporting manager');
            if (workflow.currentStage !== enums_1.WorkflowStage.PENDING_RM)
                throw new common_1.BadRequestException('RM approval not expected at this stage');
            workflow.reportingManagerApproval = true;
            workflow.currentStage = enums_1.WorkflowStage.PENDING_HR;
            leave.status = enums_1.LeaveStatus.PENDING_HR;
        }
        else if (approverType === enums_1.ApproverType.HR_MANAGER) {
            if (approver.role !== enums_1.UserRole.HR_MANAGER)
                throw new common_1.BadRequestException('Approver must be an HR manager');
            if (workflow.currentStage !== enums_1.WorkflowStage.PENDING_HR)
                throw new common_1.BadRequestException('HR approval not expected at this stage');
            await this.validateLeaveBalanceForApproval(leave);
            const rmApproval = await this.approvalRepo.findOne({ where: { leaveRequestId: leaveId, approverType: enums_1.ApproverType.REPORTING_MANAGER, action: enums_1.ApprovalAction.APPROVE } });
            if (rmApproval && rmApproval.approverId === approverId) {
                throw new common_1.BadRequestException('Unique approvers required: HR cannot be the same as RM');
            }
            workflow.hrManagerApproval = true;
            workflow.currentStage = enums_1.WorkflowStage.COMPLETED;
            leave.status = enums_1.LeaveStatus.APPROVED;
        }
        else {
            throw new common_1.BadRequestException('Invalid approver type');
        }
        await this.workflowRepo.save(workflow);
        await this.leaveRepo.save(leave);
        const approval = this.approvalRepo.create({ leaveRequestId: leaveId, approverId, approverType, action: enums_1.ApprovalAction.APPROVE, comments: comments ?? null });
        await this.approvalRepo.save(approval);
        return leave;
    }
    async getPendingForApprover(approverId, approverRole) {
        if (approverRole === 'reporting_manager') {
            return this.leaveRepo
                .createQueryBuilder('l')
                .innerJoin(leave_workflow_entity_1.LeaveWorkflow, 'w', 'w.leaveRequestId = l.id AND w.currentStage = :stage', { stage: enums_1.WorkflowStage.PENDING_RM })
                .innerJoin('l.employee', 'e')
                .where('e.reportingManagerId = :approverId', { approverId })
                .orderBy('l.appliedAt', 'ASC')
                .getMany();
        }
        return this.leaveRepo
            .createQueryBuilder('l')
            .innerJoin(leave_workflow_entity_1.LeaveWorkflow, 'w', 'w.leaveRequestId = l.id AND w.currentStage = :stage', { stage: enums_1.WorkflowStage.PENDING_HR })
            .orderBy('l.appliedAt', 'ASC')
            .getMany();
    }
    async getLeaveBalance(employeeId, year) {
        const quotas = {
            [enums_1.LeaveType.CASUAL]: 12,
            [enums_1.LeaveType.SICK]: 10,
            [enums_1.LeaveType.VACATION]: 18,
            [enums_1.LeaveType.MATERNITY]: 180,
        };
        const balances = await this.balanceRepo.find({ where: { employeeId, year } });
        const byType = new Map();
        for (const b of balances)
            byType.set(b.leaveType, b);
        const response = {
            casualLeave: { total: quotas[enums_1.LeaveType.CASUAL], used: byType.get(enums_1.LeaveType.CASUAL)?.used ?? 0, remaining: 0 },
            sickLeave: { total: quotas[enums_1.LeaveType.SICK], used: byType.get(enums_1.LeaveType.SICK)?.used ?? 0, remaining: 0 },
            vacationLeave: { total: quotas[enums_1.LeaveType.VACATION], used: byType.get(enums_1.LeaveType.VACATION)?.used ?? 0, remaining: 0 },
        };
        response.casualLeave.remaining = response.casualLeave.total - response.casualLeave.used;
        response.sickLeave.remaining = response.sickLeave.total - response.sickLeave.used;
        response.vacationLeave.remaining = response.vacationLeave.total - response.vacationLeave.used;
        return response;
    }
    async validateLeaveBalanceForApproval(leave) {
        const year = new Date(leave.startDate).getFullYear();
        const quotas = {
            [enums_1.LeaveType.CASUAL]: 12,
            [enums_1.LeaveType.SICK]: 10,
            [enums_1.LeaveType.VACATION]: 18,
            [enums_1.LeaveType.MATERNITY]: 180,
        };
        const total = quotas[leave.leaveType] ?? 0;
        let balance = await this.balanceRepo.findOne({ where: { employeeId: leave.employeeId, leaveType: leave.leaveType, year } });
        if (!balance) {
            balance = this.balanceRepo.create({ employeeId: leave.employeeId, leaveType: leave.leaveType, year, total, used: 0 });
            balance = await this.balanceRepo.save(balance);
        }
        const usedDays = balance.used + leave.totalDays;
        if (usedDays > balance.total) {
            throw new common_1.BadRequestException('Insufficient leave balance');
        }
        balance.used = usedDays;
        await this.balanceRepo.save(balance);
    }
    async rejectLeave(leaveId, approverId, approverType, comments) {
        const leave = await this.getLeave(leaveId);
        const workflow = await this.workflowRepo.findOne({ where: { leaveRequestId: leaveId } });
        if (!workflow)
            throw new common_1.NotFoundException('Workflow not found');
        leave.status = enums_1.LeaveStatus.REJECTED;
        workflow.currentStage = enums_1.WorkflowStage.COMPLETED;
        await this.workflowRepo.save(workflow);
        await this.leaveRepo.save(leave);
        const approval = this.approvalRepo.create({ leaveRequestId: leaveId, approverId, approverType, action: enums_1.ApprovalAction.REJECT, comments: comments ?? null });
        await this.approvalRepo.save(approval);
        return leave;
    }
    async getApprovalHistory(leaveId) {
        const leave = await this.getLeave(leaveId);
        const approvals = await this.approvalRepo.find({ where: { leaveRequestId: leaveId }, order: { timestamp: 'ASC' } });
        return { leaveRequest: leave, approvals };
    }
};
exports.LeavesService = LeavesService;
exports.LeavesService = LeavesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(leave_request_entity_1.LeaveRequest)),
    __param(1, (0, typeorm_1.InjectRepository)(leave_approval_entity_1.LeaveApproval)),
    __param(2, (0, typeorm_1.InjectRepository)(leave_workflow_entity_1.LeaveWorkflow)),
    __param(3, (0, typeorm_1.InjectRepository)(leave_balance_entity_1.LeaveBalance)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        employees_service_1.EmployeesService])
], LeavesService);
//# sourceMappingURL=leaves.service.js.map