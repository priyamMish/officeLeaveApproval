"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeavesModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const leave_request_entity_1 = require("./leave-request.entity");
const leave_approval_entity_1 = require("./leave-approval.entity");
const leave_workflow_entity_1 = require("./leave-workflow.entity");
const leave_balance_entity_1 = require("./leave-balance.entity");
const leaves_service_1 = require("./leaves.service");
const leaves_controller_1 = require("./leaves.controller");
const employees_module_1 = require("../employees/employees.module");
let LeavesModule = class LeavesModule {
};
exports.LeavesModule = LeavesModule;
exports.LeavesModule = LeavesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([leave_request_entity_1.LeaveRequest, leave_approval_entity_1.LeaveApproval, leave_workflow_entity_1.LeaveWorkflow, leave_balance_entity_1.LeaveBalance]),
            employees_module_1.EmployeesModule,
        ],
        providers: [leaves_service_1.LeavesService],
        controllers: [leaves_controller_1.LeavesController],
        exports: [leaves_service_1.LeavesService, typeorm_1.TypeOrmModule],
    })
], LeavesModule);
//# sourceMappingURL=leaves.module.js.map