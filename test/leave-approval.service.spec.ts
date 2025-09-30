import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeavesService } from '../src/leaves/leaves.service';
import { LeaveRequest } from '../src/leaves/leave-request.entity';
import { LeaveApproval } from '../src/leaves/leave-approval.entity';
import { LeaveWorkflow } from '../src/leaves/leave-workflow.entity';
import { LeaveBalance } from '../src/leaves/leave-balance.entity';
import { EmployeesModule } from '../src/employees/employees.module';
import { LeaveType, ApproverType, WorkflowStage } from '../src/common/enums';

describe('LeaveApprovalService', () => {
  it('should be defined', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({ type: 'sqlite', database: ':memory:', dropSchema: true, entities: [LeaveRequest, LeaveApproval, LeaveWorkflow, LeaveBalance], synchronize: true }),
        TypeOrmModule.forFeature([LeaveRequest, LeaveApproval, LeaveWorkflow, LeaveBalance]),
        EmployeesModule,
      ],
      providers: [LeavesService],
    }).compile();

    const service = moduleRef.get(LeavesService);
    expect(service).toBeDefined();
  });
});


