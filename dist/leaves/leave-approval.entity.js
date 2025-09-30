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
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeaveApproval = void 0;
const typeorm_1 = require("typeorm");
const leave_request_entity_1 = require("./leave-request.entity");
const enums_1 = require("../common/enums");
const employee_entity_1 = require("../employees/employee.entity");
let LeaveApproval = class LeaveApproval {
    id;
    leaveRequestId;
    leaveRequest;
    approverId;
    approver;
    approverType;
    action;
    comments;
    timestamp;
};
exports.LeaveApproval = LeaveApproval;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], LeaveApproval.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], LeaveApproval.prototype, "leaveRequestId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => leave_request_entity_1.LeaveRequest, (lr) => lr.approvals),
    (0, typeorm_1.JoinColumn)({ name: 'leaveRequestId' }),
    __metadata("design:type", leave_request_entity_1.LeaveRequest)
], LeaveApproval.prototype, "leaveRequest", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], LeaveApproval.prototype, "approverId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => employee_entity_1.Employee),
    (0, typeorm_1.JoinColumn)({ name: 'approverId' }),
    __metadata("design:type", employee_entity_1.Employee)
], LeaveApproval.prototype, "approver", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: (process.env.DB_TYPE === 'sqlite' ? 'text' : 'enum'), enum: enums_1.ApproverType }),
    __metadata("design:type", String)
], LeaveApproval.prototype, "approverType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: (process.env.DB_TYPE === 'sqlite' ? 'text' : 'enum'), enum: enums_1.ApprovalAction }),
    __metadata("design:type", String)
], LeaveApproval.prototype, "action", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], LeaveApproval.prototype, "comments", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: (process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamp'), default: () => (process.env.DB_TYPE === 'sqlite' ? "(datetime('now'))" : 'CURRENT_TIMESTAMP') }),
    __metadata("design:type", Date)
], LeaveApproval.prototype, "timestamp", void 0);
exports.LeaveApproval = LeaveApproval = __decorate([
    (0, typeorm_1.Entity)()
], LeaveApproval);
//# sourceMappingURL=leave-approval.entity.js.map