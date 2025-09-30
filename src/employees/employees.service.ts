import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from './employee.entity';

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,
  ) {}

  findById(id: string) {
    return this.employeeRepo.findOne({ where: { id } });
  }

  findByEmail(email: string) {
    return this.employeeRepo.findOne({ where: { email } });
  }

  async create(data: Partial<Employee>) {
    const entity = this.employeeRepo.create(data);
    return this.employeeRepo.save(entity);
  }

  async getOrFail(id: string) {
    const emp = await this.findById(id);
    if (!emp) throw new NotFoundException('Employee not found');
    return emp;
  }

  async list() {
    return this.employeeRepo.find();
  }
}


