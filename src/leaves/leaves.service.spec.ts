import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeavesService } from './leaves.service';
import { LeaveRequest } from './leave-request.entity';
import { LeaveApproval } from './leave-approval.entity';
import { LeaveWorkflow } from './leave-workflow.entity';
import { LeaveBalance } from './leave-balance.entity';
import { EmployeesModule } from '../employees/employees.module';
import { Employee } from '../employees/employee.entity';
import { ApproverType, LeaveStatus, LeaveType, UserRole } from '../common/enums';

describe('LeaveApprovalService', () => {
  process.env.DB_TYPE = 'sqlite';
  it('should advance to HR stage after RM approval and confirm after HR', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({ type: 'sqlite', database: ':memory:', dropSchema: true, entities: [Employee, LeaveRequest, LeaveApproval, LeaveWorkflow, LeaveBalance], synchronize: true }),
        TypeOrmModule.forFeature([LeaveRequest, LeaveApproval, LeaveWorkflow, LeaveBalance]),
        EmployeesModule,
      ],
      providers: [LeavesService],
    }).compile();

    const service = moduleRef.get(LeavesService);
    const empRepo = moduleRef.get('EmployeeRepository');

    const rm = empRepo.create({ id: 'rm-1', name: 'Priya', email: 'priya@example.com', employeeCode: 'EMP100', department: 'Engineering', role: UserRole.REPORTING_MANAGER, joinDate: '2020-01-01', isActive: true });
    const hr = empRepo.create({ id: 'hr-1', name: 'Amit', email: 'amit@example.com', employeeCode: 'EMP101', department: 'HR', role: UserRole.HR_MANAGER, joinDate: '2020-01-01', isActive: true });
    const emp = empRepo.create({ id: 'e-1', name: 'Rohit', email: 'rohit@example.com', employeeCode: 'EMP102', department: 'Engineering', role: UserRole.EMPLOYEE, joinDate: '2022-01-01', isActive: true, reportingManagerId: 'rm-1' });
    await empRepo.save([rm, hr, emp]);

    const leave = await service.applyLeave('e-1', { leaveType: LeaveType.CASUAL, startDate: '2099-12-15', endDate: '2099-12-20', totalDays: 2, reason: 'vac' });
    expect(leave.status).toBe(LeaveStatus.PENDING);

    const afterRm = await service.approveLeave(leave.id, 'rm-1', ApproverType.REPORTING_MANAGER);
    expect(afterRm.status).toBe(LeaveStatus.PENDING_HR);

    const afterHr = await service.approveLeave(leave.id, 'hr-1', ApproverType.HR_MANAGER);
    expect(afterHr.status).toBe(LeaveStatus.APPROVED);
  });
});


