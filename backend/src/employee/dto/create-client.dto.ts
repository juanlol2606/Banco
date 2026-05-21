import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsOptional,
  MaxLength,
  IsDateString,
  IsIn,
  IsNumber,
} from 'class-validator';

export class CreateClientDto {
  @ApiProperty({
    description: 'Tipo de documento del cliente (ej. CC, CE, NIT)',
    maxLength: 10,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  tipoDocumento!: string;

  @ApiProperty({
    description: 'Número de documento del cliente',
    maxLength: 20,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  numDocumento!: string;

  @ApiProperty({
    description: 'Nombre del cliente',
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombreCliente!: string;

  @ApiProperty({
    description: 'Apellido del cliente',
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  apellido!: string;

  @ApiProperty({
    description: 'Correo electrónico del cliente',
    example: 'ejemplo@correo.com',
    maxLength: 150,
  })
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(150)
  email!: string;

  @ApiPropertyOptional({
    description: 'Número de teléfono del cliente',
    maxLength: 20,
  })
  @IsString()
  @IsOptional()
  @MaxLength(20)
  telefono?: string;

  @ApiPropertyOptional({
    description: 'Ciudad de residencia del cliente',
    maxLength: 80,
  })
  @IsString()
  @IsOptional()
  @MaxLength(80)
  ciudad?: string;

  @ApiPropertyOptional({
    description: 'Fecha de nacimiento del cliente (YYYY-MM-DD)',
    example: '1990-06-15',
  })
  @IsDateString()
  @IsOptional()
  fechaNacimiento?: string;

  @ApiProperty({
    description: 'Tipo de cuenta a crear para el cliente',
    enum: ['Ahorro', 'Corriente', 'Inversion'],
    example: 'Ahorro',
  })
  @IsString()
  @IsNotEmpty()
  @IsIn(['Ahorro', 'Corriente', 'Inversion'])
  tipoCuenta!: string;

  @ApiPropertyOptional({
    description: 'Tasa de interés de la cuenta (ej. 0.03 para 3%)',
    example: 0.03,
  })
  @IsNumber()
  @IsOptional()
  tasaInteres?: number;
}
