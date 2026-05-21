import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ description: 'Número de documento', example: '12345678' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  numDocumento!: string;
}
