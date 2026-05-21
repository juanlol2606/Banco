import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { EmployeeService } from './employee.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { IssueCardDto } from './dto/issue-card.dto';
import { CreateEmployeeDto } from './dto/create-employee.dto';

@ApiTags('Employee')
@Controller('employee')
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  // ── Employees ──────────────────────────────────────────────────────────
  @Get()
  @ApiOperation({ summary: 'Obtener todos los empleados' })
  @ApiResponse({ status: 200, description: 'Lista completa de empleados.' })
  getAllEmployees() {
    return this.employeeService.getAllEmployees();
  }

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo empleado' })
  @ApiResponse({ status: 201, description: 'Empleado creado exitosamente.' })
  createEmployee(@Body() dto: CreateEmployeeDto) {
    return this.employeeService.createEmployee(dto);
  }

  @Patch(':id/employee')
  @ApiOperation({ summary: 'Editar empleado' })
  @ApiParam({ name: 'id', type: Number })
  editEmployee(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateEmployeeDto,
  ) {
    return this.employeeService.updateEmployee(id, dto);
  }

  @Delete(':id/employee')
  @ApiOperation({ summary: 'Eliminar empleado' })
  @ApiParam({ name: 'id', type: Number })
  deleteEmployee(@Param('id', ParseIntPipe) id: number) {
    return this.employeeService.deleteEmployee(id);
  }

  // ── Loans ──────────────────────────────────────────────────────────────
  @Get('loans/pending')
  @ApiOperation({ summary: 'Obtener préstamos pendientes' })
  @ApiResponse({ status: 200, description: 'Lista de préstamos pendientes.' })
  getPendingLoans() {
    return this.employeeService.getPendingLoans();
  }

  @Get('loans/all')
  @ApiOperation({ summary: 'Obtener todos los préstamos con filtros' })
  @ApiQuery({ name: 'estado', required: false })
  @ApiQuery({ name: 'clienteId', required: false, type: Number })
  getAllLoans(
    @Query('estado') estado?: string,
    @Query('clienteId') clienteId?: string,
  ) {
    return this.employeeService.getAllLoans(
      estado,
      clienteId ? parseInt(clienteId) : undefined,
    );
  }

  @Patch(':id/loan/:loanId/review')
  @ApiOperation({ summary: 'Aprobar o rechazar un préstamo pendiente' })
  @ApiParam({ name: 'id', description: 'ID del empleado', type: Number })
  @ApiParam({ name: 'loanId', description: 'ID del préstamo', type: Number })
  @ApiBody({
    schema: { type: 'object', properties: { isApproved: { type: 'boolean' } } },
  })
  @ApiResponse({ status: 200, description: 'Préstamo revisado exitosamente.' })
  reviewLoan(
    @Param('id', ParseIntPipe) id: number,
    @Param('loanId', ParseIntPipe) loanId: number,
    @Body('isApproved') isApproved: boolean,
  ) {
    return this.employeeService.reviewLoan(id, loanId, isApproved);
  }

  // ── Clients ────────────────────────────────────────────────────────────
  @Post('client')
  @ApiOperation({ summary: 'Crear un nuevo cliente' })
  @ApiResponse({ status: 201, description: 'Cliente creado exitosamente.' })
  createClient(@Body() createClientDto: CreateClientDto) {
    return this.employeeService.createClient(createClientDto);
  }

  @Patch('client/:id')
  @ApiOperation({ summary: 'Editar un cliente existente' })
  @ApiParam({ name: 'id', description: 'ID del cliente', type: Number })
  @ApiResponse({ status: 200, description: 'Cliente actualizado.' })
  updateClient(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateClientDto,
  ) {
    return this.employeeService.updateClient(id, dto);
  }

  @Delete('client/:id')
  @ApiOperation({ summary: 'Eliminar un cliente' })
  @ApiParam({ name: 'id', description: 'ID del cliente', type: Number })
  @ApiResponse({ status: 200, description: 'Cliente eliminado exitosamente.' })
  @ApiResponse({ status: 404, description: 'Cliente no encontrado.' })
  deleteClient(@Param('id', ParseIntPipe) id: number) {
    return this.employeeService.deleteClient(id);
  }

  // ── Cards ──────────────────────────────────────────────────────────────
  @Post(':id/card')
  @ApiOperation({ summary: 'Emitir una nueva tarjeta' })
  @ApiParam({ name: 'id', description: 'ID del empleado', type: Number })
  @ApiResponse({ status: 201, description: 'Tarjeta emitida exitosamente.' })
  issueCard(
    @Param('id', ParseIntPipe) id: number,
    @Body() issueCardDto: IssueCardDto,
  ) {
    return this.employeeService.issueCard(id, issueCardDto);
  }
}
