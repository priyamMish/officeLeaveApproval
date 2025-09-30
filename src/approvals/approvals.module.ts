import { Module } from '@nestjs/common';
import { LeavesModule } from '../leaves/leaves.module';
import { ApprovalsController } from './approvals.controller';

@Module({
  imports: [LeavesModule],
  controllers: [ApprovalsController],
})
export class ApprovalsModule {}


