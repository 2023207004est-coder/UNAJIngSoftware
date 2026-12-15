export interface MovimientoCaja {
  id?: number;
  tipo: 'INGRESO' | 'EGRESO';
  monto: number;
  concepto: string;
  referencia?: string;
  fecha?: string;
}

export interface SaldoCaja {
  saldo: number;
  totalIngresos: number;
  totalEgresos: number;
}
