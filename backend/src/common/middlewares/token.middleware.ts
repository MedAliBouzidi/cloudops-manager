import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class TokenMiddleware implements NestMiddleware {
  constructor(private jwtService: JwtService) { }
  use(req: any, res: any, next: () => void) {
    let headers = req.get('Authorization');
    if (!headers) throw new UnauthorizedException('Please log in');

    let token = headers.split(' ')[1];
    try {
      let decodedToken = this.jwtService.verify(token);
      next();
    } catch (err) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
