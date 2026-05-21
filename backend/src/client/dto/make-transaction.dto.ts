import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString, IsNotEmpty, IsNumber, IsPositive, IsIn,
  IsInt, IsOptional, MaxLength,
} from 'class-validator';

export class MakeTransactionDto {
  @ApiProperty({ enum: ['Deposito', 'Retiro', 'Transferencia', 'Pago_Servicio'] })
  @IsString()
  @IsNotEmpty()
  @IsIn(['Deposito', 'Retiro', 'Transferencia', 'Pago_Servicio'])
  tipo!: string;

  @ApiProperty({ example: 100000 })
  @IsNumber()
  @IsPositive()
  monto!: number;

  @ApiPropertyOptional({ maxLength: 250 })
  @IsString()
  @IsOptional()
  @MaxLength(250)
  descripcion?: string;

  @ApiPropertyOptional({ description: 'ID de la cuenta origen (Retiro, Transferencia, Pago_Servicio)' })
  @IsInt()
  @IsOptional()
  cuentaOrigenId?: number;

  @ApiPropertyOptional({ description: 'ID de la cuenta destino (Deposito, Transferencia)' })
  @IsInt()
  @IsOptional()
  cuentaDestinoId?: number;
}
