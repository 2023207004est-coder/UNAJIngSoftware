export interface Inventario {
  id?: number;
  productoId: number;
  nombreProducto: string;
  stock: number;
  stockMinimo: number;
  actualizadoEn?: string;
}

export interface MovimientoStock {
  cantidad: number;
  nombreProducto?: string;
}
