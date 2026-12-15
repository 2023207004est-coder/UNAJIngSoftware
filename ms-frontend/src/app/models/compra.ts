export interface DetalleDocumento {
  productoId: number;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal?: number;
}

export interface Compra {
  id?: number;
  proveedorId: number;
  proveedorNombre: string;
  metodoPago: string;
  total: number;
  estado: string;
  fecha?: string;
  detalles: DetalleDocumento[];
}

export interface CompraRequest {
  proveedorId: number;
  proveedorNombre: string;
  metodoPago: string;
  detalles: DetalleDocumento[];
}
