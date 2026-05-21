import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsIn } from 'class-validator';

export class UpdateCardStatusDto {
  @ApiProperty({ enum: ['Activa', 'Bloqueada', 'Cancelada'] })
  @IsString()
  @IsNotEmpty()
  @IsIn(['Activa', 'Bloqueada', 'Cancelada'])
  estado!: string;
}
