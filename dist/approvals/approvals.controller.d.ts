import { LeavesService } from '../leaves/leaves.service';
export declare class ApprovalsController {
    private readonly leavesService;
    constructor(leavesService: LeavesService);
    pending(user: any): Promise<import("../leaves/leave-request.entity").LeaveRequest[]>;
}
