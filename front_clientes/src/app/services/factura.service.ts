import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FacturasService {
  private apiUrl = 'http://localhost:3000/facturas';

  constructor(private http: HttpClient) {}

  // POST: Crear nueva factura
  create(facturaData: any): Observable<any> {
    return this.http.post(this.apiUrl, facturaData);
  }

  // GET: Descargar el PDF
  downloadPdf(id: number): void {
    const url = `${this.apiUrl}/${id}/pdf`;
    // Abrir en nueva ventana o forzar descarga
    window.open(url, '_blank');
  }
}