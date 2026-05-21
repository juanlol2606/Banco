import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsNumber, IsPositive, IsIn, Min } from 'class-validator';

export class RequestLoanDto {
  @ApiProperty({ enum: ['Personal', 'Hipotecario', 'Libre Inversión', 'Vehicular'] })
  @IsString()
  @IsNotEmpty()
  @IsIn(['Personal', 'Hipotecario', 'Libre Inversión', 'Vehicular'])
  tipoPrestamo!: string;

  @ApiProperty({ example: 5000000 })
  @IsNumber()
  @IsPositive()
  montoOriginal!: number;

  @ApiProperty({ example: 0.015, description: 'Tasa de interés mensual (ej. 0.015 = 1.5%)' })
  @IsNumber()
  @Min(0)
  tasaInteres!: number;

  @ApiProperty({ example: 24 })
  @IsNumber()
  @IsPositive()
  numCuotas!: number;

  @ApiProperty({ example: 250000 })
  @IsNumber()
  @IsPositive()
  cuotaMensual!: number;
}
