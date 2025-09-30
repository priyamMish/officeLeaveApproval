import { Repository } from 'typeorm';
import { LeaveRequest } from '../leaves/leave-request.entity';
export declare class AdminController {
    private readonly leaveRepo;
    constructor(leaveRepo: Repository<LeaveRequest>);
    pendingApprovals(): Promise<{
        pending_rm: number;
        pending_hr: number;
    }>;
    leaveSummary(): Promise<any[]>;
}
