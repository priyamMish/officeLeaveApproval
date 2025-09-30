"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkflowStage = exports.ApprovalAction = exports.ApproverType = exports.LeaveStatus = exports.LeaveType = exports.UserRole = void 0;
var UserRole;
(function (UserRole) {
    UserRole["EMPLOYEE"] = "employee";
    UserRole["REPORTING_MANAGER"] = "reporting_manager";
    UserRole["HR_MANAGER"] = "hr_manager";
    UserRole["ADMIN"] = "admin";
})(UserRole || (exports.UserRole = UserRole = {}));
var LeaveType;
(function (LeaveType) {
    LeaveType["CASUAL"] = "casual";
    LeaveType["SICK"] = "sick";
    LeaveType["VACATION"] = "vacation";
    LeaveType["MATERNITY"] = "maternity";
})(LeaveType || (exports.LeaveType = LeaveType = {}));
var LeaveStatus;
(function (LeaveStatus) {
    LeaveStatus["PENDING"] = "pending";
    LeaveStatus["PENDING_HR"] = "pending_hr";
    LeaveStatus["APPROVED"] = "approved";
    LeaveStatus["REJECTED"] = "rejected";
})(LeaveStatus || (exports.LeaveStatus = LeaveStatus = {}));
var ApproverType;
(function (ApproverType) {
    ApproverType["REPORTING_MANAGER"] = "reporting_manager";
    ApproverType["HR_MANAGER"] = "hr_manager";
})(ApproverType || (exports.ApproverType = ApproverType = {}));
var ApprovalAction;
(function (ApprovalAction) {
    ApprovalAction["APPROVE"] = "approve";
    ApprovalAction["REJECT"] = "reject";
})(ApprovalAction || (exports.ApprovalAction = ApprovalAction = {}));
var WorkflowStage;
(function (WorkflowStage) {
    WorkflowStage["PENDING_RM"] = "pending_rm";
    WorkflowStage["PENDING_HR"] = "pending_hr";
    WorkflowStage["COMPLETED"] = "completed";
})(WorkflowStage || (exports.WorkflowStage = WorkflowStage = {}));
//# sourceMappingURL=enums.js.map