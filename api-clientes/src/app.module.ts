import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ClientesModule } from './clientes/clientes.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cliente } from './clientes/entities/cliente.entity';
// 1. Importamos las nuevas entidades
import { Factura } from './facturas/entities/factura.entity';
import { DetalleFactura } from './facturas/entities/detalle-factura.entity';
import { FacturasModule } from './facturas/facturas.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: "mysql",
      host: "localhost",
      port: 3306,
      username: "root",
      password: "root", //para mamp
      database: "sextoapiclientes",
      // 2. Agregamos las entidades al arreglo
      entities: [Cliente, Factura, DetalleFactura], 
      synchronize: true,
    }),
    ClientesModule,
    // 3. ¡Agregamos el módulo de facturas aquí!
    FacturasModule 
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}