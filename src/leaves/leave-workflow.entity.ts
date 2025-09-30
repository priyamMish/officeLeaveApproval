import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { LeaveRequest } from './leave-request.entity';
import { WorkflowStage } from '../common/enums';

@Entity()
export class LeaveWorkflow {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  leaveRequestId: string;

  @ManyToOne(() => LeaveRequest)
  @JoinColumn({ name: 'leaveRequestId' })
  leaveRequest: LeaveRequest;

  @Column({ default: false })
  reportingManagerApproval: boolean;

  @Column({ default: false })
  hrManagerApproval: boolean;

  @Column({ type: (process.env.DB_TYPE === 'sqlite' ? 'text' : 'enum') as any, enum: WorkflowStage, default: WorkflowStage.PENDING_RM })
  currentStage: WorkflowStage;

  @Column({ type: (process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamp') as any, default: () => (process.env.DB_TYPE === 'sqlite' ? "(datetime('now'))" : 'CURRENT_TIMESTAMP') })
  createdAt: Date;
}


