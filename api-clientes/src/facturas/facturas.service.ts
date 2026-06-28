import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Factura } from './entities/factura.entity';
import { DetalleFactura } from './entities/detalle-factura.entity';
import { CreateFacturaDto } from './dto/create-factura.dto';
import { TDocumentDefinitions } from 'pdfmake/interfaces';

@Injectable()
export class FacturasService {
  constructor(
    @InjectRepository(Factura)
    private facturaRepository: Repository<Factura>,
  ) {}

  // Lógica de Creación con Transacción
  async create(createFacturaDto: CreateFacturaDto): Promise<Factura> {
    return await this.facturaRepository.manager.transaction(async (transactionalEntityManager) => {
      const total = createFacturaDto.detalles.reduce((acc, d) => acc + (d.cantidad * d.precio_unitario), 0);

      const factura = this.facturaRepository.create({
        cliente_id: createFacturaDto.cliente_id,
        total: total,
        fecha: new Date()
      });
      const savedFactura = await transactionalEntityManager.save(Factura, factura);

      const detalles = createFacturaDto.detalles.map(d => ({
        ...d,
        subtotal: d.cantidad * d.precio_unitario,
        factura_id: savedFactura.id
      }));
      
      const savedDetalles = await transactionalEntityManager.save(DetalleFactura, detalles);
      
      return { ...savedFactura, detalles: savedDetalles } as Factura;
    });
  }

  // Lógica de Generación de PDF
  async generatePdf(id: number): Promise<PDFKit.PDFDocument> {
    const factura = await this.facturaRepository.findOne({
      where: { id },
      relations: { cliente: true, detalles: true },
    });

    if (!factura) {
      throw new NotFoundException(`Factura con ID ${id} no encontrada`);
    }

    const fonts = {
      Helvetica: {
        normal: 'Helvetica',
        bold: 'Helvetica-Bold',
        italics: 'Helvetica-Oblique',
        bolditalics: 'Helvetica-BoldOblique'
      }
    };

    // Uso de require para evitar conflictos con el compilador de TS
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const PdfPrinter = require('pdfmake');
    const printer = new PdfPrinter(fonts);

    const docDefinition: TDocumentDefinitions = {
      defaultStyle: { font: 'Helvetica' },
      content: [
        { text: 'TechVision', style: 'header', alignment: 'center' },
        { text: 'Comprobante de Servicios Tecnológicos\n\n', style: 'subheader', alignment: 'center' },
        {
          columns: [
            { text: `Factura N°: 00${factura.id}\nFecha: ${factura.fecha.toLocaleDateString()}` },
            { 
              text: `Cliente: ${factura.cliente.nombres}\nCédula: ${factura.cliente.cedula}\nDirección: ${factura.cliente.direccion}`, 
              alignment: 'right' 
            }
          ]
        },
        { text: '\nDetalle de Productos/Servicios\n', style: 'subheader' },
        {
          layout: 'lightHorizontalLines',
          table: {
            headerRows: 1,
            widths: ['*', 'auto', 'auto', 'auto'],
            body: [
              [{ text: 'Descripción', bold: true }, { text: 'Cant.', bold: true }, { text: 'P. Unitario', bold: true }, { text: 'Subtotal', bold: true }],
              ...factura.detalles.map(d => [
                d.producto,
                d.cantidad.toString(),
                `$${Number(d.precio_unitario).toFixed(2)}`,
                `$${Number(d.subtotal).toFixed(2)}`
              ]),
              [
                { text: 'TOTAL', colSpan: 3, alignment: 'right', bold: true }, 
                {}, {}, { text: `$${Number(factura.total).toFixed(2)}`, bold: true }
              ]
            ]
          }
        },
        { text: '\nGracias por confiar en nuestros servicios.', alignment: 'center', italics: true }
      ],
      styles: {
        header: { fontSize: 24, bold: true, margin: [0, 0, 0, 5], color: '#2c3e50' },
        subheader: { fontSize: 14, bold: true, margin: [0, 5, 0, 5], color: '#7f8c8d' }
      }
    };

    const pdfDoc = printer.createPdfKitDocument(docDefinition);
    //pdfDoc.end();
    return pdfDoc;
  }
}