import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { TeamService } from '@/team/team.service.js';
import { PaginationDto } from '@/common/pagination/pagination.dto.js';
import { paginate } from '@/common/pagination/paginate.js';
import { UserRole } from '@/common/enums/user-role.enum.js';

@Injectable()
export class UserService {
  @InjectRepository(User) private userRepo: Repository<User>
  constructor(private teamService: TeamService) { }

  async create(createUserDto: CreateUserDto) {
    const usersCount = await this.userRepo.count();
    const assignedRole =
      usersCount === 0 ? UserRole.ADMIN : UserRole.VIEWER;
    let newUser = this.userRepo.create({
      email: createUserDto.email,
      fullName: createUserDto.fullName,
      role: assignedRole,
    });

    newUser.password = await bcrypt.hash(createUserDto.password, 12);

    return await this.userRepo.save(newUser);
  }

  async findAll(query: PaginationDto) {
    return await paginate(this.userRepo, query, { order: { createdAt: 'DESC' } });
  }

  async findOne(id: number) {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: { teams: true }
    })
    if (!user) throw new NotFoundException("User not found");
    return user;
  }

  async findByTeam(teamId: number, query: PaginationDto) {
    await this.teamService.findOne(teamId);
    return paginate(this.userRepo, query, {
      where: { teams: { id: teamId } },
      order: { createdAt: 'DESC' },
    });
  }

  async findTeams(userId: number) {
    const user = await this.findOne(userId);
    return user.teams;
  }

  async getProfile(id: number) {
    const profile = await this.findOne(id);
    const { password, ...safeUser } = profile;
    return safeUser;
  }

  async assignUserToTeam(userId: number, teamId: number) {
    const user = await this.findOne(userId);
    const team = await this.teamService.findOne(teamId);

    const alreadyAssigned = user.teams.some((t) => t.id === team.id);
    if (alreadyAssigned) throw new ConflictException('User is already in this team');

    user.teams.push(team)
    return this.userRepo.save(user);
  }

  async removeUserFromTeam(userId: number, teamId: number) {
    const user = await this.findOne(userId);

    const teams = user.teams.filter((team) => team.id !== teamId);
    if (teams.length === user.teams.length) throw new NotFoundException('User is not in this team');

    user.teams = teams;
    return this.userRepo.save(user);
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    let user = await this.userRepo.preload({
      id: id,
      email: updateUserDto.email,
      fullName: updateUserDto.fullName,
    })
    if (!user) throw new NotFoundException("User not found")
    if (updateUserDto.password
      && updateUserDto.newPassword
      && updateUserDto.password === updateUserDto.newPassword)
      user.password = await bcrypt.hash(updateUserDto.password, 12);
    return this.userRepo.save(user);
  }

  async remove(id: number) {
    const user = await this.findOne(id);
    if (!user) throw new NotFoundException("User not found")
    return this.userRepo.softRemove(user);
  }
}
