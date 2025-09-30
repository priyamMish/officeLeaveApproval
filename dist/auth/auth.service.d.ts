import { JwtService } from '@nestjs/jwt';
import { EmployeesService } from '../employees/employees.service';
export declare class AuthService {
    private readonly employeesService;
    private readonly jwtService;
    constructor(employeesService: EmployeesService, jwtService: JwtService);
    validateUser(email: string, password: string): Promise<import("../employees/employee.entity").Employee>;
    login(user: {
        id: string;
        email: string;
        role: string;
        name: string;
    }): Promise<{
        access_token: string;
    }>;
}
