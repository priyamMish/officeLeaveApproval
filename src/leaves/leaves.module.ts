import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeaveRequest } from './leave-request.entity';
import { LeaveApproval } from './leave-approval.entity';
import { LeaveWorkflow } from './leave-workflow.entity';
import { LeaveBalance } from './leave-balance.entity';
import { LeavesService } from './leaves.service';
import { LeavesController } from './leaves.controller';
import { EmployeesModule } from '../employees/employees.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([LeaveRequest, LeaveApproval, LeaveWorkflow, LeaveBalance]),
    EmployeesModule,
  ],
  providers: [LeavesService],
  controllers: [LeavesController],
  exports: [LeavesService, TypeOrmModule],
})
export class LeavesModule {}


