import { Controller, Get, Param } from '@nestjs/common';
import { EmployeesService } from './employees.service';

@Controller('employees')
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Get()
  list() {
    return this.employeesService.list();
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.employeesService.getOrFail(id);
  }
}


