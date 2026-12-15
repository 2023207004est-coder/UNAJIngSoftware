import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { MovimientoCaja, SaldoCaja } from '../models/caja';

@Injectable({ providedIn: 'root' })
export class CajaService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/caja`;

  saldo(): Observable<SaldoCaja> {
    return this.http.get<SaldoCaja>(`${this.url}/saldo`);
  }

  movimientos(): Observable<MovimientoCaja[]> {
    return this.http.get<MovimientoCaja[]>(`${this.url}/movimientos`);
  }

  registrar(movimiento: MovimientoCaja): Observable<MovimientoCaja> {
    return this.http.post<MovimientoCaja>(`${this.url}/movimientos`, movimiento);
  }
}
