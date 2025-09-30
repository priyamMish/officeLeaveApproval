import { EmployeesService } from './employees.service';
export declare class EmployeesController {
    private readonly employeesService;
    constructor(employeesService: EmployeesService);
    list(): Promise<import("./employee.entity").Employee[]>;
    get(id: string): Promise<import("./employee.entity").Employee>;
}
