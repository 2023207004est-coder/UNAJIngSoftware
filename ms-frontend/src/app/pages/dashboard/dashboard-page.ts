import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MovimientoCaja, SaldoCaja } from '../../models/caja';
import { Compra } from '../../models/compra';
import { Inventario } from '../../models/inventario';
import { Producto } from '../../models/producto';
import { Venta } from '../../models/venta';
import { CajaService } from '../../services/caja.service';
import { CompraService } from '../../services/compra.service';
import { InventarioService } from '../../services/inventario.service';
import { ProductoService } from '../../services/producto.service';
import { VentaService } from '../../services/venta.service';
import { imagenProducto } from '../../utils/imagen';

interface PuntoDia {
  etiqueta: string;
  ventas: number;
  compras: number;
  alturaVentas: number;
  alturaCompras: number;
}

@Component({
  selector: 'app-dashboard-page',
  imports: [DecimalPipe, RouterLink],
  templateUrl: './dashboard-page.html'
})
export class DashboardPage implements OnInit {
  private readonly ventaService = inject(VentaService);
  private readonly compraService = inject(CompraService);
  private readonly cajaService = inject(CajaService);
  private readonly inventarioService = inject(InventarioService);
  private readonly productoService = inject(ProductoService);

  readonly ventas = signal<Venta[]>([]);
  readonly compras = signal<Compra[]>([]);
  readonly productos = signal<Producto[]>([]);
  readonly inventarios = signal<Inventario[]>([]);
  readonly alertas = signal<Inventario[]>([]);
  readonly movimientos = signal<MovimientoCaja[]>([]);
  readonly saldo = signal<SaldoCaja>({ saldo: 0, totalIngresos: 0, totalEgresos: 0 });

  readonly ventasHoyTotal = computed(() =>
    this.ventas().filter((v) => this.esHoy(v.fecha)).reduce((suma, v) => suma + (v.total ?? 0), 0)
  );
  readonly ventasHoyCount = computed(() => this.ventas().filter((v) => this.esHoy(v.fecha)).length);
  readonly comprasHoyCount = computed(() => this.compras().filter((c) => this.esHoy(c.fecha)).length);
  readonly comprasMesTotal = computed(() => {
    const hoy = new Date();
    return this.compras()
      .filter((c) => {
        const fecha = this.aFecha(c.fecha);
        return fecha && fecha.getMonth() === hoy.getMonth() && fecha.getFullYear() === hoy.getFullYear();
      })
      .reduce((suma, c) => suma + (c.total ?? 0), 0);
  });
  readonly stockBajo = computed(() => this.alertas().length);
  readonly topProductos = computed(() => this.productos().slice(0, 4));
  readonly ultimasVentas = computed(() => this.ventas().slice(0, 5));
  readonly ultimosMovimientos = computed(() => this.movimientos().slice(0, 5));

  private readonly stockPorProducto = computed(() => {
    const mapa = new Map<number, number>();
    for (const item of this.inventarios()) {
      mapa.set(item.productoId, item.stock);
    }
    return mapa;
  });

  readonly dias = computed<PuntoDia[]>(() => {
    const puntos: PuntoDia[] = [];
    const hoy = new Date();
    for (let i = 6; i >= 0; i--) {
      const inicio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - i);
      const fin = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + 1);
      const ventas = this.ventas()
        .filter((v) => this.enRango(v.fecha, inicio, fin))
        .reduce((suma, v) => suma + (v.total ?? 0), 0);
      const compras = this.compras()
        .filter((c) => this.enRango(c.fecha, inicio, fin))
        .reduce((suma, c) => suma + (c.total ?? 0), 0);
      puntos.push({
        etiqueta: inicio.toLocaleDateString('es-PE', { weekday: 'short' }).replace('.', ''),
        ventas,
        compras,
        alturaVentas: 0,
        alturaCompras: 0
      });
    }
    const maximo = Math.max(1, ...puntos.flatMap((p) => [p.ventas, p.compras]));
    return puntos.map((p) => ({
      ...p,
      alturaVentas: Math.round((p.ventas / maximo) * 112),
      alturaCompras: Math.round((p.compras / maximo) * 112)
    }));
  });

  ngOnInit(): void {
    this.ventaService.listar().subscribe({
      next: (data) => this.ventas.set(data),
      error: () => this.ventas.set([])
    });
    this.compraService.listar().subscribe({
      next: (data) => this.compras.set(data),
      error: () => this.compras.set([])
    });
    this.cajaService.saldo().subscribe({
      next: (data) => this.saldo.set(data),
      error: () => this.saldo.set({ saldo: 0, totalIngresos: 0, totalEgresos: 0 })
    });
    this.cajaService.movimientos().subscribe({
      next: (data) => this.movimientos.set(data),
      error: () => this.movimientos.set([])
    });
    this.inventarioService.listar().subscribe({
      next: (data) => this.inventarios.set(data),
      error: () => this.inventarios.set([])
    });
    this.inventarioService.alertas().subscribe({
      next: (data) => this.alertas.set(data),
      error: () => this.alertas.set([])
    });
    this.productoService.listar().subscribe({
      next: (data) => this.productos.set(data),
      error: () => this.productos.set([])
    });
  }

  imagen(producto: { id?: number; nombre?: string; imagenUrl?: string | null }): string {
    return imagenProducto(producto);
  }

  stock(productoId?: number): number {
    return this.stockPorProducto().get(productoId ?? -1) ?? 0;
  }

  hora(valor?: string): string {
    const fecha = this.aFecha(valor);
    if (!fecha) {
      return '—';
    }
    return fecha.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
  }

  fechaCorta(valor?: string): string {
    const fecha = this.aFecha(valor);
    if (!fecha) {
      return '—';
    }
    return fecha.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit' });
  }

  private esHoy(valor?: string): boolean {
    const fecha = this.aFecha(valor);
    if (!fecha) {
      return false;
    }
    const hoy = new Date();
    return (
      fecha.getDate() === hoy.getDate() &&
      fecha.getMonth() === hoy.getMonth() &&
      fecha.getFullYear() === hoy.getFullYear()
    );
  }

  private enRango(valor: string | undefined, inicio: Date, fin: Date): boolean {
    const fecha = this.aFecha(valor);
    return !!fecha && fecha >= inicio && fecha < fin;
  }

  private aFecha(valor?: string): Date | null {
    if (!valor) {
      return null;
    }
    const fecha = new Date(valor);
    return Number.isNaN(fecha.getTime()) ? null : fecha;
  }
}
