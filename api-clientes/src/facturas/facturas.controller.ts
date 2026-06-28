import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { FacturasService } from './facturas.service';
import { CreateFacturaDto } from './dto/create-factura.dto';
import type { Response } from 'express';
import { Res } from '@nestjs/common';

@Controller('facturas')
export class FacturasController {
  constructor(private readonly facturasService: FacturasService) {}

  @Post()
  async create(@Body() createFacturaDto: CreateFacturaDto) {
    return await this.facturasService.create(createFacturaDto);
  }

  @Get(':id/pdf')
  async downloadPdf(@Param('id') id: number, @Res() res: Response) {
    const pdfDoc = await this.facturasService.generatePdf(id);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=factura-${id}.pdf`);
    
    pdfDoc.pipe(res);
    pdfDoc.end();
  }
}