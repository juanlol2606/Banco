import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { IssueCardDto } from './dto/issue-card.dto';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EmployeeService {
  constructor(private readonly prisma: PrismaService) {}

  // ── Employees ──────────────────────────────────────────────────────────
  async getAllEmployees() {
    return this.prisma.empleado.findMany({ orderBy: { id: 'asc' } });
  }

  async createEmployee(dto: CreateEmployeeDto) {
    return this.prisma.empleado.create({
      data: {
        num_documento: dto.numDocumento,
        nombre_empleado: dto.nombreEmpleado,
        apellido: dto.apellido,
        cargo: dto.cargo,
        email_corp: dto.emailCorp,
        sucursal: dto.sucursal,
        fecha_ingreso: new Date(dto.fechaIngreso),
        estado: 'Activo',
      },
    });
  }

  async updateEmployee(id: number, dto: CreateEmployeeDto) {
    const emp = await this.prisma.empleado.findUnique({ where: { id } });
    if (!emp) throw new NotFoundException(`Empleado con ID ${id} no encontrado`);
    return this.prisma.empleado.update({
      where: { id },
      data: {
        num_documento: dto.numDocumento,
        nombre_empleado: dto.nombreEmpleado,
        apellido: dto.apellido,
        cargo: dto.cargo,
        email_corp: dto.emailCorp,
        sucursal: dto.sucursal,
        fecha_ingreso: new Date(dto.fechaIngreso),
      },
    });
  }

  async deleteEmployee(id: number) {
    const emp = await this.prisma.empleado.findUnique({ where: { id } });
    if (!emp) throw new NotFoundException(`Empleado con ID ${id} no encontrado`);
    // Desvincular préstamos y transacciones antes de eliminar
    await this.prisma.prestamo.updateMany({
      where: { empleado_id: id },
      data: { empleado_id: null },
    });
    await this.prisma.transaccion.updateMany({
      where: { empleado_id: id },
      data: { empleado_id: null },
    });
    await this.prisma.empleado.delete({ where: { id } });
    return { message: `Empleado con ID ${id} eliminado exitosamente` };
  }

  // ── Loans ──────────────────────────────────────────────────────────────
  async getPendingLoans() {
    return this.prisma.prestamo.findMany({
      where: { estado: 'Pendiente' },
      include: {
        cliente: {
          select: {
            nombre_cliente: true,
            apellido: true,
            num_documento: true,
            email: true,
          },
        },
      },
      orderBy: { id: 'desc' },
    });
  }

  async getAllLoans(estado?: string, clienteId?: number) {
    const where: any = {};
    if (estado) where.estado = estado;
    if (clienteId) where.cliente_id = clienteId;
    return this.prisma.prestamo.findMany({
      where,
      include: {
        cliente: {
          select: { nombre_cliente: true, apellido: true, num_documento: true },
        },
        empleado: {
          select: { nombre_empleado: true, apellido: true },
        },
      },
      orderBy: { id: 'desc' },
    });
  }

  async reviewLoan(employeeId: number, loanId: number, isApproved: boolean) {
    const employee = await this.prisma.empleado.findUnique({
      where: { id: employeeId },
    });
    if (!employee) {
      throw new NotFoundException(
        `Empleado con ID ${employeeId} no encontrado`,
      );
    }

    const loan = await this.prisma.prestamo.findUnique({
      where: { id: loanId },
    });
    if (!loan) {
      throw new NotFoundException(`Préstamo con ID ${loanId} no encontrado`);
    }
    if (loan.estado !== 'Pendiente') {
      throw new BadRequestException(
        `El préstamo #${loanId} ya fue procesado (estado: ${loan.estado})`,
      );
    }

    const fechaAprobacion = new Date();
    const fechaPrimerPago = new Date();
    if (isApproved) {
      fechaPrimerPago.setMonth(fechaPrimerPago.getMonth() + 1);
    }

    return this.prisma.prestamo.update({
      where: { id: loanId },
      data: {
        estado: isApproved ? 'Activo' : 'Rechazado',
        empleado_id: employeeId,
        ...(isApproved && {
          fecha_aprobacion: fechaAprobacion,
          fecha_primer_pago: fechaPrimerPago,
        }),
      },
      include: {
        cliente: {
          select: { nombre_cliente: true, apellido: true },
        },
      },
    });
  }

  // ── Clients ────────────────────────────────────────────────────────────
  async createClient(createClientDto: CreateClientDto) {
    const {
      tipoDocumento,
      numDocumento,
      nombreCliente,
      apellido,
      email,
      telefono,
      ciudad,
      fechaNacimiento,
      tipoCuenta,
      tasaInteres,
    } = createClientDto;

    const numCuenta = (
      2000000 + Math.floor(1000 + Math.random() * 9000)
    ).toString();

    const client = await this.prisma.cliente.create({
      data: {
        tipo_documento: tipoDocumento,
        num_documento: numDocumento,
        nombre_cliente: nombreCliente,
        apellido: apellido,
        email: email,
        telefono: telefono,
        ciudad: ciudad,
        fecha_nacimiento: fechaNacimiento
          ? new Date(fechaNacimiento)
          : undefined,
        fecha_registro: new Date(),
        cuenta: {
          create: {
            num_cuenta: numCuenta,
            tipo_cuenta: tipoCuenta,
            saldo: 0,
            tasa_interes: tasaInteres ?? 0,
          },
        },
      },
      include: { cuenta: true },
    });

    return client;
  }

  async updateClient(clientId: number, dto: UpdateClientDto) {
    const client = await this.prisma.cliente.findUnique({
      where: { id: clientId },
    });
    if (!client) {
      throw new NotFoundException(`Cliente con ID ${clientId} no encontrado`);
    }

    return this.prisma.cliente.update({
      where: { id: clientId },
      data: {
        tipo_documento: dto.tipoDocumento,
        num_documento: dto.numDocumento,
        nombre_cliente: dto.nombreCliente,
        apellido: dto.apellido,
        email: dto.email,
        telefono: dto.telefono,
        ciudad: dto.ciudad,
        fecha_nacimiento: dto.fechaNacimiento
          ? new Date(dto.fechaNacimiento)
          : undefined,
      },
    });
  }

  async deleteClient(clientId: number) {
    const client = await this.prisma.cliente.findUnique({
      where: { id: clientId },
      include: { cuenta: true, prestamo: true },
    });
    if (!client) {
      throw new NotFoundException(`Cliente con ID ${clientId} no encontrado`);
    }

    // Eliminar en orden respetando FK constraints
    const loanIds = client.prestamo.map((p) => p.id);
    if (loanIds.length > 0) {
      await this.prisma.pago_prestamo.deleteMany({
        where: { prestamo_id: { in: loanIds } },
      });
    }

    await this.prisma.prestamo.deleteMany({ where: { cliente_id: clientId } });

    const cuentaIds = client.cuenta.map((c) => c.id);
    if (cuentaIds.length > 0) {
      await this.prisma.tarjeta.deleteMany({
        where: { cuenta_id: { in: cuentaIds } },
      });
      await this.prisma.transaccion.deleteMany({
        where: {
          OR: [
            { cuenta_origen_id: { in: cuentaIds } },
            { cuenta_destino_id: { in: cuentaIds } },
          ],
        },
      });
      await this.prisma.cuenta.deleteMany({ where: { cliente_id: clientId } });
    }

    await this.prisma.cliente.delete({ where: { id: clientId } });
    return { message: `Cliente con ID ${clientId} eliminado exitosamente` };
  }

  // ── Cards ──────────────────────────────────────────────────────────────
  async issueCard(employeeId: number, data: IssueCardDto) {
    const employee = await this.prisma.empleado.findUnique({
      where: { id: employeeId },
    });
    if (!employee) {
      throw new NotFoundException(
        `Empleado con ID ${employeeId} no encontrado`,
      );
    }

    const account = await this.prisma.cuenta.findUnique({
      where: { id: data.cuentaId },
    });
    if (!account) {
      throw new NotFoundException(
        `Cuenta con ID ${data.cuentaId} no encontrada`,
      );
    }

    if (data.tipoTarjeta === 'Crédito' && !data.cupoCredito) {
      throw new BadRequestException(
        'Se requiere el cupo de crédito para tarjetas de crédito',
      );
    }

    const numTarjeta = Array.from({ length: 16 }, () =>
      Math.floor(Math.random() * 10),
    ).join('');

    const fechaExpedicion = new Date();
    const fechaVencimiento = new Date();
    fechaVencimiento.setFullYear(fechaVencimiento.getFullYear() + 5);

    return this.prisma.tarjeta.create({
      data: {
        cuenta_id: data.cuentaId,
        num_tarjeta: numTarjeta,
        tipo_tarjeta: data.tipoTarjeta,
        marca: data.marca,
        fecha_expedicion: fechaExpedicion,
        fecha_vencimiento: fechaVencimiento,
        cupo_credito: data.tipoTarjeta === 'Crédito' ? data.cupoCredito : null,
        cupo_disponible:
          data.tipoTarjeta === 'Crédito' ? data.cupoCredito : null,
        estado: 'Activa',
      },
    });
  }
}
