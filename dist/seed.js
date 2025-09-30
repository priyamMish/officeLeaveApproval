"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const typeorm_1 = require("typeorm");
const employee_entity_1 = require("./employees/employee.entity");
const leave_request_entity_1 = require("./leaves/leave-request.entity");
const leave_approval_entity_1 = require("./leaves/leave-approval.entity");
const leave_workflow_entity_1 = require("./leaves/leave-workflow.entity");
const leave_balance_entity_1 = require("./leaves/leave-balance.entity");
const enums_1 = require("./common/enums");
const bcrypt = __importStar(require("bcrypt"));
const ds = new typeorm_1.DataSource(process.env.DB_TYPE === 'sqlite'
    ? {
        type: 'sqlite',
        database: process.env.DB_SQLITE_PATH || 'dev.sqlite',
        synchronize: true,
        entities: [employee_entity_1.Employee, leave_request_entity_1.LeaveRequest, leave_approval_entity_1.LeaveApproval, leave_workflow_entity_1.LeaveWorkflow, leave_balance_entity_1.LeaveBalance],
    }
    : {
        type: 'postgres',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432', 10),
        username: process.env.DB_USERNAME || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
        database: process.env.DB_DATABASE || 'leave_management',
        synchronize: true,
        entities: [employee_entity_1.Employee, leave_request_entity_1.LeaveRequest, leave_approval_entity_1.LeaveApproval, leave_workflow_entity_1.LeaveWorkflow, leave_balance_entity_1.LeaveBalance],
    });
async function main() {
    await ds.initialize();
    const repo = ds.getRepository(employee_entity_1.Employee);
    const hash = await bcrypt.hash('Password@123', 10);
    const priya = repo.create({ name: 'Priya Sharma', email: 'priya@example.com', employeeCode: 'EMP100', department: 'Engineering', role: enums_1.UserRole.REPORTING_MANAGER, joinDate: '2020-01-01', isActive: true, passwordHash: hash });
    const amit = repo.create({ name: 'Amit Gupta', email: 'amit@example.com', employeeCode: 'EMP101', department: 'HR', role: enums_1.UserRole.HR_MANAGER, joinDate: '2020-01-01', isActive: true, passwordHash: hash });
    const rohit = repo.create({ name: 'Rohit Singh', email: 'rohit@example.com', employeeCode: 'EMP102', department: 'Engineering', role: enums_1.UserRole.EMPLOYEE, joinDate: '2022-06-10', isActive: true, passwordHash: hash });
    await repo.save([priya, amit]);
    rohit.reportingManagerId = priya.id;
    await repo.save(rohit);
    console.log('Seed complete');
    await ds.destroy();
}
main().catch((e) => {
    console.error(e);
    process.exit(1);
});
//# sourceMappingURL=seed.js.map