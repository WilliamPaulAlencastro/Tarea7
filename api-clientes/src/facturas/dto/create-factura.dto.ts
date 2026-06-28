import { IsNumber, IsArray, IsNotEmpty, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class DetalleDto {
  @IsNotEmpty()
  producto!: string;
  @IsNumber()
  cantidad!: number;
  @IsNumber()
  precio_unitario!: number;
}

export class CreateFacturaDto {
  @IsNumber()
  cliente_id!: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DetalleDto)
  detalles!: DetalleDto[];
}