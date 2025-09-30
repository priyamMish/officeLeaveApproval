import { Repository } from 'typeorm';
import { Employee } from './employee.entity';
export declare class EmployeesService {
    private readonly employeeRepo;
    constructor(employeeRepo: Repository<Employee>);
    findById(id: string): Promise<Employee | null>;
    findByEmail(email: string): Promise<Employee | null>;
    create(data: Partial<Employee>): Promise<Employee>;
    getOrFail(id: string): Promise<Employee>;
    list(): Promise<Employee[]>;
}
