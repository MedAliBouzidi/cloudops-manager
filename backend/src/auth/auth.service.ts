import { Injectable, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '@/user/entities/user.entity.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User) private userRep: Repository<User>,
        private jwtService: JwtService
    ) { }

    async login(loginDto: LoginDto) {
        let { email, password } = loginDto;
        let user = await this.userRep.findOne({
            where: { email },
            select: {
                id: true,
                role: true,
                email: true,
                password: true,
                fullName: true,
            }
        });

        if (!user) throw new NotFoundException('Email not found');

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) throw new NotFoundException('Email or Password invalid');
        else {
            const token = this.jwtService.sign({
                id: user.id,
                role: user.role,
                email: user.email,
                fullName: user.fullName,
            });
            return { access_token: token };
        }
    }
}
