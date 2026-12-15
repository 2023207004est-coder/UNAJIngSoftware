import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Inventario, MovimientoStock } from '../models/inventario';

@Injectable({ providedIn: 'root' })
export class InventarioService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/inventario`;

  listar(): Observable<Inventario[]> {
    return this.http.get<Inventario[]>(this.url);
  }

  alertas(): Observable<Inventario[]> {
    return this.http.get<Inventario[]>(`${this.url}/alertas`);
  }

  buscarPorProducto(productoId: number): Observable<Inventario> {
    return this.http.get<Inventario>(`${this.url}/producto/${productoId}`);
  }

  guardar(inventario: Inventario): Observable<Inventario> {
    return this.http.post<Inventario>(this.url, inventario);
  }

  actualizar(id: number, inventario: Inventario): Observable<Inventario> {
    return this.http.put<Inventario>(`${this.url}/${id}`, inventario);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  entrada(productoId: number, movimiento: MovimientoStock): Observable<Inventario> {
    return this.http.post<Inventario>(`${this.url}/producto/${productoId}/entrada`, movimiento);
  }

  salida(productoId: number, movimiento: MovimientoStock): Observable<Inventario> {
    return this.http.post<Inventario>(`${this.url}/producto/${productoId}/salida`, movimiento);
  }
}
