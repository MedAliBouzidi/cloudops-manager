import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '@/user/entities/user.entity.js';
import dotenv from 'dotenv';

dotenv.config();

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        @InjectRepository(User) private userRepo: Repository<User>,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: process.env.JWT_SECRET || 'supersecretcode',
        });
    }

    async validate(payload: any) {
        const user = await this.userRepo.findOneBy({ id: payload.id });
        if (!user) throw new UnauthorizedException("User not found");

        return {
            role: user?.role,
            email: user?.email,
            fullName: user?.fullName,
            id: user?.id,
        };
    }
}