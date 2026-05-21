import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    // Buscar como empleado primero
    const empleado = await this.prisma.empleado.findFirst({
      where: { num_documento: dto.numDocumento },
    });

    if (empleado) {
      const payload = {
        sub: empleado.id,
        numDocumento: empleado.num_documento,
        nombre: `${empleado.nombre_empleado} ${empleado.apellido}`,
        role: 'empleado',
      };
      return {
        access_token: this.jwtService.sign(payload),
        role: 'empleado',
        id: empleado.id,
        nombre: `${empleado.nombre_empleado} ${empleado.apellido}`,
        cargo: empleado.cargo,
      };
    }

    // Buscar como cliente
    const cliente = await this.prisma.cliente.findFirst({
      where: { num_documento: dto.numDocumento },
    });

    if (cliente) {
      const payload = {
        sub: cliente.id,
        numDocumento: cliente.num_documento,
        nombre: `${cliente.nombre_cliente} ${cliente.apellido}`,
        role: 'cliente',
      };
      return {
        access_token: this.jwtService.sign(payload),
        role: 'cliente',
        id: cliente.id,
        nombre: `${cliente.nombre_cliente} ${cliente.apellido}`,
      };
    }

    throw new UnauthorizedException(
      'Número de documento no encontrado en el sistema',
    );
  }

  async getProfile(userId: number, role: string) {
    if (role === 'empleado') {
      return this.prisma.empleado.findUnique({ where: { id: userId } });
    }
    return this.prisma.cliente.findUnique({ where: { id: userId } });
  }
}
