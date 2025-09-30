import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { LeaveType } from '../common/enums';

@Entity()
@Unique(['employeeId', 'leaveType', 'year'])
export class LeaveBalance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  employeeId: string;

  @Column({ type: (process.env.DB_TYPE === 'sqlite' ? 'text' : 'enum') as any, enum: LeaveType })
  leaveType: LeaveType;

  @Column('int')
  year: number;

  @Column('int')
  total: number;

  @Column('int', { default: 0 })
  used: number;
}


