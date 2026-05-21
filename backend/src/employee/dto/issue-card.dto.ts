import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString, IsNotEmpty, IsIn, IsInt, IsPositive,
  IsNumber, IsOptional,
} from 'class-validator';

export class IssueCardDto {
  @ApiProperty({ description: 'ID de la cuenta', example: 1 })
  @IsInt()
  @IsPositive()
  cuentaId!: number;

  @ApiProperty({ enum: ['Débito', 'Crédito'] })
  @IsString()
  @IsNotEmpty()
  @IsIn(['Débito', 'Crédito'])
  tipoTarjeta!: string;

  @ApiProperty({ enum: ['Visa', 'Mastercard', 'Amex'] })
  @IsString()
  @IsNotEmpty()
  @IsIn(['Visa', 'Mastercard', 'Amex'])
  marca!: string;

  @ApiPropertyOptional({ description: 'Cupo de crédito (requerido para tarjetas de crédito)', example: 5000000 })
  @IsNumber()
  @IsOptional()
  cupoCredito?: number;
}
