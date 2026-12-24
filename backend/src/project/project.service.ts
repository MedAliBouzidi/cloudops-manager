import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Project } from './entities/project.entity.js';
import { Repository } from 'typeorm';
import { TeamService } from '@/team/team.service.js';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';
import { paginate } from '@/common/pagination/paginate.js';

@Injectable()
export class ProjectService {
  @InjectRepository(Project) private projectRepo: Repository<Project>
  constructor(private readonly teamService: TeamService) { }

  async create(createProjectDto: CreateProjectDto) {
    const team = await this.teamService.findOne(createProjectDto.teamId)

    return await this.projectRepo.save({
      name: createProjectDto.name,
      description: createProjectDto.description,
      team: team
    })
  }

  async findAll(query: PaginationDto) {
    return paginate(this.projectRepo, query, { order: { createdAt: 'DESC' } })
  }

  async findOne(id: number) {
    const project = await this.projectRepo.findOne({
      where: { id },
      relations: { team: true }
    })
    if (!project) throw new NotFoundException('Project not found')
    return project
  }

  async findByTeam(teamId: number, query: PaginationDto) {
    await this.teamService.findOne(teamId);
    return paginate(this.projectRepo, query, {
      where: { team: { id: teamId } },
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: number, updateProjectDto: UpdateProjectDto) {
    const project = await this.projectRepo.preload({
      id,
      name: updateProjectDto.name,
      description: updateProjectDto.description,
    })
    if (!project) throw new NotFoundException('Project not found')

    if (updateProjectDto.teamId) {
      const team = await this.teamService.findOne(updateProjectDto.teamId)
      project.team = team
    }

    return await this.projectRepo.save(project)
  }

  async remove(id: number) {
    const project = await this.findOne(id)
    return await this.projectRepo.softRemove(project)
  }
}
