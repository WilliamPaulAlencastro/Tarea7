import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Cliente } from '../../clientes/entities/cliente.entity';
import { DetalleFactura } from './detalle-factura.entity';

@Entity('facturas')
export class Factura {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int' })
  cliente_id!: number;

  @CreateDateColumn({ type: 'datetime' })
  fecha!: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total!: number;

  // Relación con Cliente
  @ManyToOne(() => Cliente)
  @JoinColumn({ name: 'cliente_id' })
  cliente!: Cliente;

  // Relación con el detalle de la factura
  @OneToMany(() => DetalleFactura, (detalle) => detalle.factura, { cascade: true })
  detalles!: DetalleFactura[];
}