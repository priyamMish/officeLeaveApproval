import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Employee } from '../employees/employee.entity';
import { LeaveStatus, LeaveType } from '../common/enums';
import { LeaveApproval } from './leave-approval.entity';

@Entity()
export class LeaveRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  employeeId: string;

  @ManyToOne(() => Employee, (e) => e.leaveRequests, { eager: true })
  @JoinColumn({ name: 'employeeId' })
  employee: Employee;

  @Column({ type: (process.env.DB_TYPE === 'sqlite' ? 'text' : 'enum') as any, enum: LeaveType })
  leaveType: LeaveType;

  @Column({ type: 'date' })
  startDate: string;

  @Column({ type: 'date' })
  endDate: string;

  @Column('int')
  totalDays: number;

  @Column({ type: 'text' })
  reason: string;

  @Column({ type: (process.env.DB_TYPE === 'sqlite' ? 'text' : 'enum') as any, enum: LeaveStatus, default: LeaveStatus.PENDING })
  status: LeaveStatus;

  @Column({ type: (process.env.DB_TYPE === 'sqlite' ? 'datetime' : 'timestamp') as any, default: () => (process.env.DB_TYPE === 'sqlite' ? "(datetime('now'))" : 'CURRENT_TIMESTAMP') })
  appliedAt: Date;

  @Column({ type: 'text', nullable: true })
  documents?: string | null;

  @OneToMany(() => LeaveApproval, (la) => la.leaveRequest)
  approvals: LeaveApproval[];
}


