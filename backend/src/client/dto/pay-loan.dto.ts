import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsPositive, IsNumber, IsOptional, Min } from 'class-validator';

export class PayLoanDto {
  @ApiProperty({ description: 'ID de la cuenta de débito', example: 1 })
  @IsInt()
  @IsPositive()
  accountId!: number;

  @ApiPropertyOptional({ description: 'Monto a pagar (por defecto, la cuota mensual)', example: 250000 })
  @IsNumber()
  @Min(1)
  @IsOptional()
  amount?: number;
}
