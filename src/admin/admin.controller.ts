import { Controller, Get } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LeaveRequest } from '../leaves/leave-request.entity';
import { LeaveStatus } from '../common/enums';

@Controller('admin')
export class AdminController {
  constructor(
    @InjectRepository(LeaveRequest)
    private readonly leaveRepo: Repository<LeaveRequest>,
  ) {}

  @Get('pending-approvals')
  async pendingApprovals() {
    const count = await this.leaveRepo.count({ where: { status: LeaveStatus.PENDING } });
    const countHr = await this.leaveRepo.count({ where: { status: LeaveStatus.PENDING_HR } });
    return { pending_rm: count, pending_hr: countHr };
  }

  @Get('leave-summary')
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
        approved: LeaveStatus.APPROVED,
        rejected: LeaveStatus.REJECTED,
        pending: LeaveStatus.PENDING,
        pending_hr: LeaveStatus.PENDING_HR,
      })
      .getRawMany();
    return rows;
  }
}


