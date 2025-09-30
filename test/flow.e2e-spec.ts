import { INestApplication, CanActivate, ExecutionContext } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import request from 'supertest';
import { LeavesModule } from '../src/leaves/leaves.module';
import { EmployeesModule } from '../src/employees/employees.module';
import { ApprovalsModule } from '../src/approvals/approvals.module';
import { AdminModule } from '../src/admin/admin.module';
import { Employee } from '../src/employees/employee.entity';
import { LeaveRequest } from '../src/leaves/leave-request.entity';
import { LeaveApproval } from '../src/leaves/leave-approval.entity';
import { LeaveWorkflow } from '../src/leaves/leave-workflow.entity';
import { LeaveBalance } from '../src/leaves/leave-balance.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole, ApproverType, LeaveType } from '../src/common/enums';
import { JwtAuthGuard } from '../src/auth/jwt.guard';

class FakeGuard implements CanActivate {
  constructor(private user: any) {}
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    req.user = this.user;
    return true;
  }
}

describe('E2E Flow', () => {
  process.env.DB_TYPE = 'sqlite';
  let app: INestApplication;
  let employeeRepo: Repository<Employee>;
  let leaveRepo: Repository<LeaveRequest>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({ type: 'sqlite', database: ':memory:', dropSchema: true, entities: [Employee, LeaveRequest, LeaveApproval, LeaveWorkflow, LeaveBalance], synchronize: true }),
        LeavesModule,
        EmployeesModule,
        ApprovalsModule,
        AdminModule,
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue(new FakeGuard({ userId: 'seed-emp', email: 'rohit@example.com', role: UserRole.EMPLOYEE, name: 'Rohit Singh' }))
      .compile();

    app = moduleRef.createNestApplication();
    await app.init();

    employeeRepo = moduleRef.get(getRepositoryToken(Employee));
    leaveRepo = moduleRef.get(getRepositoryToken(LeaveRequest));

    const rm = employeeRepo.create({ id: 'rm-1', name: 'Priya Sharma', email: 'priya@example.com', employeeCode: 'EMP100', department: 'Engineering', role: UserRole.REPORTING_MANAGER, joinDate: '2020-01-01', isActive: true });
    const hr = employeeRepo.create({ id: 'hr-1', name: 'Amit Gupta', email: 'amit@example.com', employeeCode: 'EMP101', department: 'HR', role: UserRole.HR_MANAGER, joinDate: '2020-01-01', isActive: true });
    const emp = employeeRepo.create({ id: 'seed-emp', name: 'Rohit Singh', email: 'rohit@example.com', employeeCode: 'EMP102', department: 'Engineering', role: UserRole.EMPLOYEE, joinDate: '2022-06-10', isActive: true, reportingManagerId: 'rm-1' });
    await employeeRepo.save([rm, hr, emp]);
  });

  afterAll(async () => {
    await app.close();
  });

  it('Apply → RM Approve → HR Approve → approved', async () => {
    const server = app.getHttpServer();
    // Apply leave
    const applyRes = await request(server)
      .post('/leaves')
      .send({ leaveType: LeaveType.CASUAL, startDate: '2099-12-15', endDate: '2099-12-17', totalDays: 3, reason: 'Wedding' })
      .expect(201);
    const leaveId = applyRes.body.id;

    // RM approval
    await app.select(ApprovalsModule); // no-op, ensure module loaded
    // Switch guard user to RM
    (app as any).guards = [new FakeGuard({ userId: 'rm-1', email: 'priya@example.com', role: UserRole.REPORTING_MANAGER, name: 'Priya Sharma' })];
    await request(server)
      .post(`/leaves/${leaveId}/approve`)
      .send({ approverType: ApproverType.REPORTING_MANAGER, comments: 'ok' })
      .expect(201);

    // HR approval
    (app as any).guards = [new FakeGuard({ userId: 'hr-1', email: 'amit@example.com', role: UserRole.HR_MANAGER, name: 'Amit Gupta' })];
    await request(server)
      .post(`/leaves/${leaveId}/approve`)
      .send({ approverType: ApproverType.HR_MANAGER, comments: 'ok' })
      .expect(201);

    const leave = await leaveRepo.findOne({ where: { id: leaveId } });
    expect(leave?.status).toBe('approved');
  });
});


