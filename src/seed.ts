import 'dotenv/config';
import { DataSource } from 'typeorm';
import { Employee } from './employees/employee.entity';
import { LeaveRequest } from './leaves/leave-request.entity';
import { LeaveApproval } from './leaves/leave-approval.entity';
import { LeaveWorkflow } from './leaves/leave-workflow.entity';
import { LeaveBalance } from './leaves/leave-balance.entity';
import { UserRole } from './common/enums';
import * as bcrypt from 'bcrypt';

const ds = new DataSource(
  process.env.DB_TYPE === 'sqlite'
    ? {
        type: 'sqlite',
        database: process.env.DB_SQLITE_PATH || 'dev.sqlite',
        synchronize: true,
        entities: [Employee, LeaveRequest, LeaveApproval, LeaveWorkflow, LeaveBalance],
      }
    : {
        type: 'postgres',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432', 10),
        username: process.env.DB_USERNAME || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
        database: process.env.DB_DATABASE || 'leave_management',
        synchronize: true,
        entities: [Employee, LeaveRequest, LeaveApproval, LeaveWorkflow, LeaveBalance],
      },
);

async function main() {
  await ds.initialize();
  const repo = ds.getRepository(Employee);

  const hash = await bcrypt.hash('Password@123', 10);
  const priya = repo.create({ name: 'Priya Sharma', email: 'priya@example.com', employeeCode: 'EMP100', department: 'Engineering', role: UserRole.REPORTING_MANAGER, joinDate: '2020-01-01', isActive: true, passwordHash: hash });
  const amit = repo.create({ name: 'Amit Gupta', email: 'amit@example.com', employeeCode: 'EMP101', department: 'HR', role: UserRole.HR_MANAGER, joinDate: '2020-01-01', isActive: true, passwordHash: hash });
  const rohit = repo.create({ name: 'Rohit Singh', email: 'rohit@example.com', employeeCode: 'EMP102', department: 'Engineering', role: UserRole.EMPLOYEE, joinDate: '2022-06-10', isActive: true, passwordHash: hash });

  await repo.save([priya, amit]);
  rohit.reportingManagerId = priya.id;
  await repo.save(rohit);

  console.log('Seed complete');
  await ds.destroy();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});


