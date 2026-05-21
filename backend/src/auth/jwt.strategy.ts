import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'aurebank_secret_2024',
    });
  }

  async validate(payload: any) {
    return {
      sub: payload.sub,
      numDocumento: payload.numDocumento,
      nombre: payload.nombre,
      role: payload.role,
    };
  }
}
