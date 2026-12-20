import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTeamDto } from './dto/create-team.dto.js';
import { UpdateTeamDto } from './dto/update-team.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Team } from './entities/team.entity.js';
import { Repository } from 'typeorm';

@Injectable()
export class TeamService {
  @InjectRepository(Team) private teamRepo: Repository<Team>

  async create(createTeamDto: CreateTeamDto) {
    return await this.teamRepo.save(createTeamDto);
  }

  async findAll() {
    return await this.teamRepo.find()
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
