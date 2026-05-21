import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RequestLoanDto } from './dto/request-loan.dto';
import { PayLoanDto } from './dto/pay-loan.dto';
import { MakeTransactionDto } from './dto/make-transaction.dto';
import { UpdateCardStatusDto } from './dto/update-card-status.dto';

@Injectable()
export class ClientService {
  constructor(private readonly prisma: PrismaService) {}

  async getAllClients(search?: string, page = 1, limit = 50) {
    const where: any = {};
    if (search) {
      where.OR = [
        { nombre_cliente: { contains: search } },
        { apellido: { contains: search } },
        { num_documento: { contains: search } },
        { email: { contains: search } },
      ];
    }

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.cliente.findMany({
        where,
        skip,
        take: limit,
        orderBy: { id: 'desc' },
      }),
      this.prisma.cliente.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async getClientSummary(clientId: number) {
    const client = await this.prisma.cliente.findUnique({
      where: { id: clientId },
      include: {
        cuenta: {
          include: {
            tarjeta: true,
            transaccion_transaccion_cuenta_origen_idTocuenta: {
              orderBy: { fecha_transaccion: 'desc' },
              take: 50,
            },
            transaccion_transaccion_cuenta_destino_idTocuenta: {
              orderBy: { fecha_transaccion: 'desc' },
              take: 50,
            },
          },
        },
        prestamo: {
          include: {
            pago_prestamo: true,
            empleado: {
              select: { nombre_empleado: true, apellido: true },
            },
          },
          orderBy: { id: 'desc' },
        },
      },
    });

    if (!client) {
      throw new NotFoundException(`Cliente con ID ${clientId} no encontrado`);
    }

    return client;
  }

  async requestLoan(clientId: number, data: RequestLoanDto) {
    const client = await this.prisma.cliente.findUnique({
      where: { id: clientId },
    });
    if (!client)
      throw new NotFoundException(`Cliente con ID ${clientId} no encontrado`);

    const fechaPrimerPago = new Date();
    fechaPrimerPago.setMonth(fechaPrimerPago.getMonth() + 1);

    return this.prisma.prestamo.create({
      data: {
        cliente_id: clientId,
        tipo_prestamo: data.tipoPrestamo,
        monto_original: data.montoOriginal,
        saldo_pendiente: data.montoOriginal,
        tasa_interes: data.tasaInteres,
        num_cuotas: data.numCuotas,
        cuota_mensual: data.cuotaMensual,
        estado: 'Pendiente',
        fecha_aprobacion: new Date(),
        fecha_primer_pago: fechaPrimerPago,
      },
    });
  }

  async payLoan(clientId: number, loanId: number, data: PayLoanDto) {
    const loan = await this.prisma.prestamo.findFirst({
      where: { id: loanId, cliente_id: clientId, estado: 'Activo' },
      include: { pago_prestamo: true },
    });

    if (!loan) {
      throw new NotFoundException(
        'Préstamo activo no encontrado para este cliente',
      );
    }

    const account = await this.prisma.cuenta.findFirst({
      where: { id: data.accountId, cliente_id: clientId, estado: 'Activa' },
    });

    if (!account) {
      throw new NotFoundException(
        'Cuenta activa no encontrada para realizar el pago',
      );
    }

    const cuotaMensual = Number(loan.cuota_mensual);
    const amountToPay = data.amount || cuotaMensual;

    if (Number(account.saldo) < amountToPay) {
      throw new BadRequestException(
        'Saldo insuficiente en la cuenta para realizar el pago',
      );
    }

    const numCuota = loan.pago_prestamo.length + 1;
    const saldoPendiente = Number(loan.saldo_pendiente);
    const tasaInteres = Number(loan.tasa_interes);

    const montoInteres = saldoPendiente * tasaInteres;
    let montoCapital = amountToPay - montoInteres;

    if (montoCapital < 0) {
      throw new BadRequestException(
        'El monto a pagar ni siquiera cubre los intereses',
      );
    }

    if (montoCapital > saldoPendiente) {
      montoCapital = saldoPendiente;
    }

    const totalPagado = montoCapital + montoInteres;
    const nuevoSaldo = saldoPendiente - montoCapital;

    return this.prisma.$transaction(async (prisma) => {
      await prisma.cuenta.update({
        where: { id: data.accountId },
        data: { saldo: { decrement: totalPagado } },
      });

      const transaccion = await prisma.transaccion.create({
        data: {
          tipo: 'Pago_Prestamo',
          monto: totalPagado,
          descripcion: `Pago cuota ${numCuota} de préstamo #${loanId}`,
          estado: 'Completada',
          cuenta_origen_id: data.accountId,
        },
      });

      const pago = await prisma.pago_prestamo.create({
        data: {
          prestamo_id: loanId,
          transaccion_id: transaccion.id,
          num_cuota: numCuota,
          monto_capital: montoCapital,
          monto_interes: montoInteres,
          total_pagado: totalPagado,
        },
      });

      await prisma.prestamo.update({
        where: { id: loanId },
        data: {
          saldo_pendiente: nuevoSaldo,
          estado: nuevoSaldo <= 0 ? 'Pagado' : 'Activo',
        },
      });

      return pago;
    });
  }

  async makeTransaction(clientId: number, data: MakeTransactionDto) {
    if (data.monto <= 0) {
      throw new BadRequestException(
        'El monto de la transacción debe ser mayor a 0',
      );
    }

    return this.prisma.$transaction(async (prisma) => {
      if (data.cuentaOrigenId) {
        const cuentaOrigen = await prisma.cuenta.findFirst({
          where: {
            id: data.cuentaOrigenId,
            cliente_id: clientId,
            estado: 'Activa',
          },
        });

        if (!cuentaOrigen) {
          throw new NotFoundException(
            'Cuenta de origen no encontrada o inactiva',
          );
        }

        if (Number(cuentaOrigen.saldo) < data.monto) {
          throw new BadRequestException(
            'Saldo insuficiente en la cuenta de origen',
          );
        }
      }

      if (data.cuentaDestinoId) {
        const cuentaDestino = await prisma.cuenta.findFirst({
          where: { id: data.cuentaDestinoId, estado: 'Activa' },
        });

        if (!cuentaDestino) {
          throw new NotFoundException(
            'Cuenta de destino no encontrada o inactiva',
          );
        }
      }

      if (['Retiro', 'Transferencia', 'Pago_Servicio'].includes(data.tipo)) {
        if (!data.cuentaOrigenId) {
          throw new BadRequestException(
            `La transacción de ${data.tipo} requiere una cuenta de origen`,
          );
        }
        await prisma.cuenta.update({
          where: { id: data.cuentaOrigenId },
          data: { saldo: { decrement: data.monto } },
        });
      }

      if (['Deposito', 'Transferencia'].includes(data.tipo)) {
        if (!data.cuentaDestinoId) {
          throw new BadRequestException(
            `La transacción de ${data.tipo} requiere una cuenta de destino`,
          );
        }
        await prisma.cuenta.update({
          where: { id: data.cuentaDestinoId },
          data: { saldo: { increment: data.monto } },
        });
      }

      const transaccion = await prisma.transaccion.create({
        data: {
          tipo: data.tipo,
          monto: data.monto,
          descripcion: data.descripcion,
          estado: 'Completada',
          cuenta_origen_id: data.cuentaOrigenId || null,
          cuenta_destino_id: data.cuentaDestinoId || null,
        },
      });

      return transaccion;
    });
  }

  async updateCardStatus(
    clientId: number,
    cardId: number,
    data: UpdateCardStatusDto,
  ) {
    const card = await this.prisma.tarjeta.findFirst({
      where: {
        id: cardId,
        cuenta: { cliente_id: clientId },
      },
    });

    if (!card) {
      throw new NotFoundException(
        `Tarjeta con ID ${cardId} no encontrada para este cliente`,
      );
    }

    return this.prisma.tarjeta.update({
      where: { id: cardId },
      data: { estado: data.estado },
    });
  }
}
