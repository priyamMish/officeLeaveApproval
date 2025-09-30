import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { LeavesService } from './leaves.service';
import { LeaveType, ApproverType } from '../common/enums';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('leaves')
export class LeavesController {
  constructor(private readonly leavesService: LeavesService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  apply(@CurrentUser() user: any, @Body() body: { leaveType: LeaveType; startDate: string; endDate: string; totalDays: number; reason: string; documents?: string | null; }) {
    return this.leavesService.applyLeave(user.userId, body as any);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  myLeaves(@CurrentUser() user: any) {
    return this.leavesService.listMyLeaves(user.userId);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.leavesService.getLeave(id);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  updateDraft(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() body: { leaveType?: LeaveType; startDate?: string; endDate?: string; totalDays?: number; reason?: string; documents?: string | null },
  ) {
    return this.leavesService.updateDraft(id, user.userId, body as any);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  cancel(@Param('id') id: string, @CurrentUser() user: any) {
    return this.leavesService.cancelLeave(id, user.userId);
  }

  @Post(':id/approve')
  @UseGuards(JwtAuthGuard)
  approve(@Param('id') id: string, @CurrentUser() user: any, @Body() body: { approverType: ApproverType; comments?: string }) {
    return this.leavesService.approveLeave(id, user.userId, body.approverType, body.comments);
  }

  @Post(':id/reject')
  @UseGuards(JwtAuthGuard)
  reject(@Param('id') id: string, @CurrentUser() user: any, @Body() body: { approverType: ApproverType; comments?: string }) {
    return this.leavesService.rejectLeave(id, user.userId, body.approverType, body.comments);
  }

  @Get(':id/approval-history')
  history(@Param('id') id: string) {
    return this.leavesService.getApprovalHistory(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('/me/leave-balance')
  getBalance(@CurrentUser() user: any) {
    const year = new Date().getFullYear();
    return this.leavesService.getLeaveBalance(user.userId, year);
  }
}


