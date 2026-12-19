import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { CreateUserDto } from '@/user/dto/create-user.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @Post('signup')
    async signup(@Body() createUserDto: CreateUserDto) {
        let data = await this.authService.signup(createUserDto);
        return { message: "User created successfully", result: data };
    }

    @Post('login')
    async login(@Body() loginDto: LoginDto) {
        let response = await this.authService.login(loginDto);

        return { message: "User logged in successfully", ...response };
    }
}
