import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { UserRole } from '../common/enums';
import { LeaveRequest } from '../leaves/leave-request.entity';

@Entity()
export class Employee {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  employeeCode: string;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({ type: (process.env.DB_TYPE === 'sqlite' ? 'text' : 'text') as any, nullable: true })
  passwordHash?: string | null;

  @Column()
  department: string;

  @Column({
    type: (process.env.DB_TYPE === 'sqlite' ? 'text' : 'enum') as any,
    enum: UserRole,
    default: UserRole.EMPLOYEE,
  })
  role: UserRole;

  @Column({ nullable: true })
  reportingManagerId?: string;

  @ManyToOne(() => Employee, (e) => e.directReports, { nullable: true })
  reportingManager?: Employee | null;

  @OneToMany(() => Employee, (e) => e.reportingManager)
  directReports: Employee[];

  @Column({ type: 'date' })
  joinDate: string;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => LeaveRequest, (lr) => lr.employee)
  leaveRequests: LeaveRequest[];
}


