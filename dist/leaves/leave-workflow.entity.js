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
exports.LeaveWorkflow = void 0;
const typeorm_1 = require("typeorm");
const leave_request_entity_1 = require("./leave-request.entity");
const enums_1 = require("../common/enums");
let LeaveWorkflow = class LeaveWorkflow {
    id;
    leaveRequestId;
    leaveRequest;
    reportingManagerApproval;
    hrManagerApproval;
    currentStage;
    createdAt;
};
exports.LeaveWorkflow = LeaveWorkflow;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], LeaveWorkflow.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], LeaveWorkflow.prototype, "leaveRequestId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => leave_request_entity_1.LeaveRequest),
    (0, typeorm_1.JoinColumn)({ name: 'leaveRequestId' }),
    __metadata("design:type", leave_request_entity_1.LeaveRequest)
], LeaveWorkflow.prototype, "leaveRequest", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false }),
    __metadata("design:type", Boolean)
], LeaveWorkflow.prototype, "reportingManagerApproval", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false }),
    __metadata("design:type", Boolean)
], LeaveWorkflow.prototype, "hrManagerApproval", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: (process.env.DB_TYPE === 'sqlite' ? 'text' : 'enum'), enum: enums_1.WorkflowStage, default: enums_1.WorkflowStage.PENDING_RM }),
    __metadata("design:type", String)
], LeaveWorkflow.prototype, "currentStage", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: (process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamp'), default: () => (process.env.DB_TYPE === 'sqlite' ? "(datetime('now'))" : 'CURRENT_TIMESTAMP') }),
    __metadata("design:type", Date)
], LeaveWorkflow.prototype, "createdAt", void 0);
exports.LeaveWorkflow = LeaveWorkflow = __decorate([
    (0, typeorm_1.Entity)()
], LeaveWorkflow);
//# sourceMappingURL=leave-workflow.entity.js.map