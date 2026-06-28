import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { FacturasService } from '../../services/factura.service';

@Component({
  selector: 'app-factura-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './factura-form.html'
})
export class FacturaFormComponent {
  facturaForm: FormGroup;

  constructor(private fb: FormBuilder, private facturasService: FacturasService) {
    this.facturaForm = this.fb.group({
      cliente_id: ['', Validators.required],
      detalles: this.fb.array([])
    });
  }

  get detalles() {
    return this.facturaForm.get('detalles') as FormArray;
  }

  agregarDetalle() {
    this.detalles.push(this.fb.group({
      producto: ['', Validators.required],
      cantidad: [1, Validators.min(1)],
      precio_unitario: [0, Validators.min(0)]
    }));
  }

  guardarFactura() {
    if (this.facturaForm.valid) {
      this.facturasService.create(this.facturaForm.value).subscribe(res => {
        alert('Factura creada con ID: ' + res.id);
        this.facturasService.downloadPdf(res.id); // Descarga directa tras crear
      });
    }
  }
}