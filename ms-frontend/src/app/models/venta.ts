import { DetalleDocumento } from './compra';

export interface Venta {
  id?: string;
  clienteId: number;
  clienteNombre: string;
  metodoPago: string;
  total: number;
  estado: string;
  fecha?: string;
  detalles: DetalleDocumento[];
}

export interface VentaRequest {
  clienteId: number;
  clienteNombre: string;
  metodoPago: string;
  detalles: DetalleDocumento[];
}
