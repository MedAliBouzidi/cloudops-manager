import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateServerDto } from './dto/create-server.dto.js';
import { UpdateServerDto } from './dto/update-server.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Server } from './entities/server.entity.js';
import { Repository } from 'typeorm';
import { ProjectService } from '@/project/project.service.js';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';
import { paginate } from '@/common/pagination/paginate.js';

@Injectable()
export class ServerService {
  @InjectRepository(Server) private serverRepo: Repository<Server>;
  constructor(private readonly projectService: ProjectService) { }

  async create(createServerDto: CreateServerDto) {
    const project = await this.projectService.findOne(createServerDto.projectId);
    return await this.serverRepo.save({ ...createServerDto, project });
  }

  async findAll(query: PaginationDto) {
    return await paginate(this.serverRepo, query, {
      order: { createdAt: 'DESC' },
      relations: { project: true }
    });
  }

  async findOne(id: number) {
    const server = await this.serverRepo.findOne({ where: { id }, relations: { project: true } });
    if (!server) throw new NotFoundException(`Server not found`);
    return server;
  }

  async findByProject(projectId: number, query: PaginationDto) {
    await this.projectService.findOne(projectId);
    return paginate(this.serverRepo, query, {
      where: { project: { id: projectId } },
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: number, updateServerDto: UpdateServerDto) {
    const server = await this.serverRepo.preload({
      id,
      name: updateServerDto.name,
      provider: updateServerDto.provider,
      region: updateServerDto.region,
      cpu: updateServerDto.cpu,
      ram: updateServerDto.ram,
      storage: updateServerDto.storage,
      ip: updateServerDto.ip,
      status: updateServerDto.status,
    })
    if (!server) throw new NotFoundException(`Server not found`);

    if (updateServerDto.projectId) {
      const project = await this.projectService.findOne(updateServerDto.projectId);
      server.project = project;
    }

    return await this.serverRepo.save(server);
  }

  async remove(id: number) {
    const server = await this.findOne(id);
    return await this.serverRepo.softRemove(server);
  }
}
