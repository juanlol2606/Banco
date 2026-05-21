import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsOptional,
  MaxLength,
  IsDateString,
} from 'class-validator';

export class UpdateClientDto {
  @ApiPropertyOptional({ maxLength: 10 })
  @IsString()
  @IsOptional()
  @MaxLength(10)
  tipoDocumento?: string;

  @ApiPropertyOptional({ maxLength: 20 })
  @IsString()
  @IsOptional()
  @MaxLength(20)
  numDocumento?: string;

  @ApiPropertyOptional({ maxLength: 100 })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  nombreCliente?: string;

  @ApiPropertyOptional({ maxLength: 100 })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  apellido?: string;

  @ApiPropertyOptional({ maxLength: 150 })
  @IsEmail()
  @IsOptional()
  @MaxLength(150)
  email?: string;

  @ApiPropertyOptional({ maxLength: 20 })
  @IsString()
  @IsOptional()
  @MaxLength(20)
  telefono?: string;

  @ApiPropertyOptional({ maxLength: 80 })
  @IsString()
  @IsOptional()
  @MaxLength(80)
  ciudad?: string;

  @ApiPropertyOptional({ example: '1990-06-15' })
  @IsDateString()
  @IsOptional()
  fechaNacimiento?: string;
}
