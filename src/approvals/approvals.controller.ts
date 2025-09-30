import { Controller, Get, UseGuards } from '@nestjs/common';
import { LeavesService } from '../leaves/leaves.service';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('approvals')
export class ApprovalsController {
  constructor(private readonly leavesService: LeavesService) {}

  @UseGuards(JwtAuthGuard)
  @Get('pending')
  pending(@CurrentUser() user: any) {
    return this.leavesService.getPendingForApprover(user.userId, user.role);
  }
}


