import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTeamDto } from './dto/create-team.dto.js';
import { UpdateTeamDto } from './dto/update-team.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Team } from './entities/team.entity.js';
import { Repository } from 'typeorm';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';
import { paginate } from '@/common/pagination/paginate.js';

@Injectable()
export class TeamService {
  @InjectRepository(Team) private teamRepo: Repository<Team>

  async create(createTeamDto: CreateTeamDto) {
    return await this.teamRepo.save(createTeamDto);
  }

  async findAll(query: PaginationDto) {
    return await paginate(this.teamRepo, query, { order: { createdAt: 'DESC' } })
  }

  async findOne(id: number) {
    const team = await this.teamRepo.findOne({
      where: { id },
      relations: { users: true }
    })
    if (!team) throw new NotFoundException('Team not found')
    return team
  }

  async update(id: number, updateTeamDto: UpdateTeamDto) {
    const team = await this.teamRepo.preload({ id, ...updateTeamDto })
    if (!team) throw new NotFoundException('Team not found')
    return await this.teamRepo.save(team)
  }

  async remove(id: number) {
    const team = await this.findOne(id)
    return await this.teamRepo.softRemove(team)
  }
}
