import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { LeaveRequest } from './leave-request.entity';
import { ApprovalAction, ApproverType } from '../common/enums';
import { Employee } from '../employees/employee.entity';

@Entity()
export class LeaveApproval {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  leaveRequestId: string;

  @ManyToOne(() => LeaveRequest, (lr) => lr.approvals)
  @JoinColumn({ name: 'leaveRequestId' })
  leaveRequest: LeaveRequest;

  @Column()
  approverId: string;

  @ManyToOne(() => Employee)
  @JoinColumn({ name: 'approverId' })
  approver: Employee;

  @Column({ type: (process.env.DB_TYPE === 'sqlite' ? 'text' : 'enum') as any, enum: ApproverType })
  approverType: ApproverType;

  @Column({ type: (process.env.DB_TYPE === 'sqlite' ? 'text' : 'enum') as any, enum: ApprovalAction })
  action: ApprovalAction;

  @Column({ type: 'text', nullable: true })
  comments: string | null;

  @Column({ type: (process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamp') as any, default: () => (process.env.DB_TYPE === 'sqlite' ? "(datetime('now'))" : 'CURRENT_TIMESTAMP') })
  timestamp: Date;
}


