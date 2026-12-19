import { CreateUserDto } from '@/user/dto/create-user.dto.js';
import { UserService } from '@/user/user.service.js';
import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '@/user/entities/user.entity.js';
import { Role } from '@/user/enums/role.enum.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User) private userRep: Repository<User>,
        private usersService: UserService,
        private jwtService: JwtService
    ) { }

    async signup(createUserDto: CreateUserDto) {
        const usersCount = await this.userRep.count();

        const assignedRole =
            usersCount === 0 ? Role.ADMIN : Role.VIEWER;
        let newUser = this.userRep.create({
            email: createUserDto.email,
            fullName: createUserDto.fullName,
            role: assignedRole,
        });

        newUser.password = await bcrypt.hash(createUserDto.password, 12);

        try {
            return await this.usersService.create(newUser);
        } catch (error: any) {
            if (error['code'] === 'ER_DUP_ENTRY')
                throw new ConflictException('A user already exists with this email address.');

            console.error(error);
            throw new InternalServerErrorException("An error occurred during registration.");
        }
    }

    async login(loginDto: LoginDto) {
        let { email, password } = loginDto;
        let user = await this.usersService.findOneByEmail(email);

        if (!user) throw new NotFoundException('Email not found');

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) throw new NotFoundException('Email or Password invalid');
        else {
            const token = this.jwtService.sign({
                id: user.id,
                role: user.role,
                email: user.email,
            });
            return { access_token: token };
        }
    }
}
