import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateEnvironmentDto } from './dto/create-environment.dto.js';
import { UpdateEnvironmentDto } from './dto/update-environment.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Environment } from './entities/environment.entity.js';
import { Repository } from 'typeorm';
import { ProjectService } from '@/project/project.service.js';
import { paginate } from '@/common/pagination/paginate.js';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';

@Injectable()
export class EnvironmentService {
  @InjectRepository(Environment) private environmentRepo: Repository<Environment>
  constructor(private readonly projectService: ProjectService) { }

  async create(createEnvironmentDto: CreateEnvironmentDto) {
    const project = await this.projectService.findOne(createEnvironmentDto.projectId)

    return this.environmentRepo.save({
      name: createEnvironmentDto.name,
      type: createEnvironmentDto.type,
      project: project
    })
  }

  async findAll(query: PaginationDto) {
    return paginate(this.environmentRepo, query)
  }

  async findOne(id: number) {
    const environment = await this.environmentRepo.findOne({
      where: { id },
      relations: { project: true }
    })
    if (!environment) throw new NotFoundException('Environment not found')
    return environment
  }

  async findByProject(projectId: number, query: PaginationDto) {
    await this.projectService.findOne(projectId);
    return paginate(this.environmentRepo, query, {
      where: { project: { id: projectId } },
    });
  }

  async update(id: number, updateEnvironmentDto: UpdateEnvironmentDto) {
    const environment = await this.environmentRepo.preload({
      id,
      name: updateEnvironmentDto.name,
      type: updateEnvironmentDto.type,
    })
    if (!environment) throw new NotFoundException('Environment not found')

    if (updateEnvironmentDto.projectId) {
      const project = await this.projectService.findOne(updateEnvironmentDto.projectId)
      environment.project = project
    }

    return await this.environmentRepo.save(environment)
  }

  async remove(id: number) {
    const environment = await this.findOne(id)
    return await this.environmentRepo.remove(environment)
  }
}
