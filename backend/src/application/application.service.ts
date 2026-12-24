import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateApplicationDto } from './dto/create-application.dto.js';
import { UpdateApplicationDto } from './dto/update-application.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Application } from './entities/application.entity.js';
import { Repository } from 'typeorm';
import { EnvironmentService } from '@/environment/environment.service.js';
import { ServerService } from '@/server/server.service.js';
import { paginate } from '@/common/pagination/paginate.js';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';

@Injectable()
export class ApplicationService {
  @InjectRepository(Application) private applicationRepo: Repository<Application>
  constructor(
    private readonly environmentService: EnvironmentService,
    private readonly serverService: ServerService
  ) { }

  async create(createApplicationDto: CreateApplicationDto) {
    let environment
    if (createApplicationDto.environmentId)
      environment = await this.environmentService.findOne(createApplicationDto.environmentId)

    let server
    if (createApplicationDto.serverId)
      server = await this.serverService.findOne(createApplicationDto.serverId)

    return await this.applicationRepo.save({ ...createApplicationDto, environment, server })
  }

  async findAll(query: PaginationDto) {
    return paginate(this.applicationRepo, query,
      {
        order: { createdAt: 'DESC' },
        relations: { environment: true, server: true }
      }
    )
  }

  async findOne(id: number) {
    const application = await this.applicationRepo.findOne({
      where: { id },
      relations: { environment: true, server: true }
    })
    if (!application) throw new NotFoundException("Application not found")
    return application
  }

  async findByServer(serverId: number, query: PaginationDto) {
    await this.serverService.findOne(serverId);
    return paginate(this.applicationRepo, query, {
      where: { server: { id: serverId } },
      order: { createdAt: 'DESC' },
      relations: { environment: true },
    });
  }

  async findByEnvironment(environmentId: number, query: PaginationDto) {
    await this.environmentService.findOne(environmentId);
    return paginate(this.applicationRepo, query, {
      where: { environment: { id: environmentId } },
      order: { createdAt: 'DESC' },
      relations: { server: true },
    });
  }

  async update(id: number, updateApplicationDto: UpdateApplicationDto) {
    const application = await this.applicationRepo.preload({
      id,
      name: updateApplicationDto.name,
      version: updateApplicationDto.version,
      status: updateApplicationDto.status,
    })
    if (!application) throw new NotFoundException("Application not found")

    if (updateApplicationDto.environmentId) {
      const environment = await this.environmentService.findOne(updateApplicationDto.environmentId)
      application.environment = environment
    }

    if (updateApplicationDto.serverId) {
      const server = await this.serverService.findOne(updateApplicationDto.serverId)
      application.server = server
    }

    return await this.applicationRepo.save(application)
  }

  async remove(id: number) {
    const application = await this.findOne(id)
    return await this.applicationRepo.softRemove(application);
  }
}
