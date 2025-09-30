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
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const leave_request_entity_1 = require("../leaves/leave-request.entity");
const enums_1 = require("../common/enums");
let AdminController = class AdminController {
    leaveRepo;
    constructor(leaveRepo) {
        this.leaveRepo = leaveRepo;
    }
    async pendingApprovals() {
        const count = await this.leaveRepo.count({ where: { status: enums_1.LeaveStatus.PENDING } });
        const countHr = await this.leaveRepo.count({ where: { status: enums_1.LeaveStatus.PENDING_HR } });
        return { pending_rm: count, pending_hr: countHr };
    }
    async leaveSummary() {
        const rows = await this.leaveRepo
            .createQueryBuilder('l')
            .leftJoin('l.employee', 'e')
            .select('e.department', 'department')
            .addSelect('count(*)', 'total')
            .addSelect('sum(case when l.status = :approved then 1 else 0 end)', 'approved')
            .addSelect('sum(case when l.status = :rejected then 1 else 0 end)', 'rejected')
            .addSelect('sum(case when l.status = :pending then 1 else 0 end)', 'pending_rm')
            .addSelect('sum(case when l.status = :pending_hr then 1 else 0 end)', 'pending_hr')
            .groupBy('e.department')
            .setParameters({
            approved: enums_1.LeaveStatus.APPROVED,
            rejected: enums_1.LeaveStatus.REJECTED,
            pending: enums_1.LeaveStatus.PENDING,
            pending_hr: enums_1.LeaveStatus.PENDING_HR,
        })
            .getRawMany();
        return rows;
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('pending-approvals'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "pendingApprovals", null);
__decorate([
    (0, common_1.Get)('leave-summary'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "leaveSummary", null);
exports.AdminController = AdminController = __decorate([
    (0, common_1.Controller)('admin'),
    __param(0, (0, typeorm_1.InjectRepository)(leave_request_entity_1.LeaveRequest)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], AdminController);
//# sourceMappingURL=admin.controller.js.map