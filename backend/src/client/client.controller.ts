import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { ClientService } from './client.service';
import { RequestLoanDto } from './dto/request-loan.dto';
import { PayLoanDto } from './dto/pay-loan.dto';
import { MakeTransactionDto } from './dto/make-transaction.dto';
import { UpdateCardStatusDto } from './dto/update-card-status.dto';

@ApiTags('Client')
@Controller('client')
export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  @Get()
  @ApiOperation({
    summary: 'Obtener todos los clientes',
    description: 'Soporta búsqueda por nombre, documento o email.',
  })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Lista de clientes.' })
  getAllClients(
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.clientService.getAllClients(
      search,
      page ? parseInt(page) : undefined,
      limit ? parseInt(limit) : undefined,
    );
  }

  @Get(':id/summary')
  @ApiOperation({ summary: 'Obtener el resumen completo de un cliente' })
  @ApiParam({ name: 'id', description: 'ID del cliente', type: Number })
  @ApiResponse({ status: 200, description: 'Resumen del cliente.' })
  @ApiResponse({ status: 404, description: 'Cliente no encontrado.' })
  getClientSummary(@Param('id', ParseIntPipe) id: number) {
    return this.clientService.getClientSummary(id);
  }

  @Post(':id/loan')
  @ApiOperation({ summary: 'Solicitar un préstamo' })
  @ApiParam({ name: 'id', description: 'ID del cliente', type: Number })
  @ApiResponse({ status: 201, description: 'Préstamo solicitado.' })
  requestLoan(
    @Param('id', ParseIntPipe) id: number,
    @Body() requestLoanDto: RequestLoanDto,
  ) {
    return this.clientService.requestLoan(id, requestLoanDto);
  }

  @Post(':id/loan/:loanId/pay')
  @ApiOperation({ summary: 'Pagar cuota de un préstamo' })
  @ApiParam({ name: 'id', description: 'ID del cliente', type: Number })
  @ApiParam({ name: 'loanId', description: 'ID del préstamo', type: Number })
  @ApiResponse({ status: 201, description: 'Pago procesado.' })
  payLoan(
    @Param('id', ParseIntPipe) id: number,
    @Param('loanId', ParseIntPipe) loanId: number,
    @Body() payLoanDto: PayLoanDto,
  ) {
    return this.clientService.payLoan(id, loanId, payLoanDto);
  }

  @Post(':id/transaction')
  @ApiOperation({ summary: 'Realizar una transacción' })
  @ApiParam({ name: 'id', description: 'ID del cliente', type: Number })
  @ApiResponse({ status: 201, description: 'Transacción completada.' })
  makeTransaction(
    @Param('id', ParseIntPipe) id: number,
    @Body() makeTransactionDto: MakeTransactionDto,
  ) {
    return this.clientService.makeTransaction(id, makeTransactionDto);
  }

  @Patch(':id/card/:cardId/status')
  @ApiOperation({ summary: 'Actualizar estado de tarjeta' })
  @ApiParam({ name: 'id', description: 'ID del cliente', type: Number })
  @ApiParam({ name: 'cardId', description: 'ID de la tarjeta', type: Number })
  @ApiResponse({ status: 200, description: 'Estado actualizado.' })
  updateCardStatus(
    @Param('id', ParseIntPipe) id: number,
    @Param('cardId', ParseIntPipe) cardId: number,
    @Body() updateCardStatusDto: UpdateCardStatusDto,
  ) {
    return this.clientService.updateCardStatus(id, cardId, updateCardStatusDto);
  }
}
