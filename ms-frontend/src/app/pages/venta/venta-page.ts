import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Cliente } from '../../models/cliente';
import { Inventario } from '../../models/inventario';
import { Producto } from '../../models/producto';
import { Venta } from '../../models/venta';
import { ClienteService } from '../../services/cliente.service';
import { InventarioService } from '../../services/inventario.service';
import { NotificacionService } from '../../services/notificacion.service';
import { ProductoService } from '../../services/producto.service';
import { VentaService } from '../../services/venta.service';
import { imagenProducto } from '../../utils/imagen';

interface LineaVenta {
  productoId: number;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
}

@Component({
  selector: 'app-venta-page',
  imports: [ReactiveFormsModule, DecimalPipe],
  templateUrl: './venta-page.html'
})
export class VentaPage implements OnInit {
  private readonly service = inject(VentaService);
  private readonly clienteService = inject(ClienteService);
  private readonly productoService = inject(ProductoService);
  private readonly inventarioService = inject(InventarioService);
  private readonly notificacion = inject(NotificacionService);
  private readonly fb = inject(FormBuilder);

  readonly ventas = signal<Venta[]>([]);
  readonly clientes = signal<Cliente[]>([]);
  readonly productos = signal<Producto[]>([]);
  readonly inventarios = signal<Inventario[]>([]);
  readonly lineas = signal<LineaVenta[]>([this.lineaVacia()]);
  readonly guardando = signal(false);

  readonly total = computed(() =>
    Math.round(
      this.lineas().reduce((suma, l) => suma + l.cantidad * l.precioUnitario, 0) * 100
    ) / 100
  );

  readonly ventasHoy = computed(() => {
    const hoy = new Date();
    return this.ventas()
      .filter((v) => {
        const fecha = v.fecha ? new Date(v.fecha) : null;
        return (
          fecha &&
          fecha.getDate() === hoy.getDate() &&
          fecha.getMonth() === hoy.getMonth() &&
          fecha.getFullYear() === hoy.getFullYear()
        );
      })
      .reduce((suma, v) => suma + (v.total ?? 0), 0);
  });

  private readonly stockPorProducto = computed(() => {
    const mapa = new Map<number, number>();
    for (const item of this.inventarios()) {
      mapa.set(item.productoId, item.stock);
    }
    return mapa;
  });

  readonly form = this.fb.nonNullable.group({
    clienteId: [0, [Validators.required, Validators.min(1)]],
    metodoPago: ['EFECTIVO', [Validators.required]]
  });

  ngOnInit(): void {
    this.listar();
    this.clienteService.listar().subscribe({
      next: (data) => this.clientes.set(data),
      error: () => this.clientes.set([])
    });
    this.productoService.listar().subscribe({
      next: (data) => this.productos.set(data),
      error: () => this.productos.set([])
    });
    this.cargarInventario();
  }

  listar(): void {
    this.service.listar().subscribe({
      next: (data) => this.ventas.set(data),
      error: () => this.ventas.set([])
    });
  }

  cargarInventario(): void {
    this.inventarioService.listar().subscribe({
      next: (data) => this.inventarios.set(data),
      error: () => this.inventarios.set([])
    });
  }

  stockDe(productoId: number): number | null {
    const valor = this.stockPorProducto().get(productoId);
    return valor === undefined ? null : valor;
  }

  imagen(productoId: number): string {
    return imagenProducto({ id: productoId });
  }

  private lineaVacia(): LineaVenta {
    return { productoId: 0, nombreProducto: '', cantidad: 1, precioUnitario: 0 };
  }

  agregarLinea(): void {
    this.lineas.update((lineas) => [...lineas, this.lineaVacia()]);
  }

  quitarLinea(indice: number): void {
    this.lineas.update((lineas) => {
      const copia = lineas.filter((_, i) => i !== indice);
      return copia.length ? copia : [this.lineaVacia()];
    });
  }

  cambiarProducto(indice: number, valor: string): void {
    const productoId = Number(valor);
    const producto = this.productos().find((p) => p.id === productoId);
    this.lineas.update((lineas) =>
      lineas.map((linea, i) =>
        i === indice
          ? {
              ...linea,
              productoId,
              nombreProducto: producto?.nombre ?? '',
              precioUnitario: producto?.precio ?? 0
            }
          : linea
      )
    );
  }

  cambiarCantidad(indice: number, valor: string): void {
    const cantidad = Math.max(1, Number(valor) || 1);
    this.lineas.update((lineas) => lineas.map((l, i) => (i === indice ? { ...l, cantidad } : l)));
  }

  cambiarPrecio(indice: number, valor: string): void {
    const precioUnitario = Math.max(0, Number(valor) || 0);
    this.lineas.update((lineas) => lineas.map((l, i) => (i === indice ? { ...l, precioUnitario } : l)));
  }

  subtotal(linea: LineaVenta): number {
    return Math.round(linea.cantidad * linea.precioUnitario * 100) / 100;
  }

  registrar(): void {
    const datos = this.form.getRawValue();
    if (datos.clienteId < 1) {
      this.form.markAllAsTouched();
      this.notificacion.error('Seleccione un cliente');
      return;
    }
    const detalles = this.lineas().filter((l) => l.productoId > 0 && l.cantidad > 0 && l.precioUnitario > 0);
    if (!detalles.length) {
      this.notificacion.error('Agregue al menos un producto con cantidad y precio');
      return;
    }
    for (const linea of detalles) {
      const stock = this.stockDe(linea.productoId);
      if (stock === null) {
        this.notificacion.error(`El producto "${linea.nombreProducto}" no tiene stock registrado`);
        return;
      }
      if (linea.cantidad > stock) {
        this.notificacion.error(`Stock insuficiente para "${linea.nombreProducto}": disponible ${stock}`);
        return;
      }
    }

    const cliente = this.clientes().find((c) => c.id === datos.clienteId);
    this.guardando.set(true);
    this.service
      .registrar({
        clienteId: datos.clienteId,
        clienteNombre: cliente?.nombre ?? `Cliente ${datos.clienteId}`,
        metodoPago: datos.metodoPago,
        detalles: detalles.map((l) => ({ ...l, subtotal: this.subtotal(l) }))
      })
      .subscribe({
        next: (venta) => {
          this.guardando.set(false);
          this.notificacion.exito(`Venta registrada por S/ ${venta.total.toFixed(2)}. Inventario y caja actualizados.`);
          this.form.reset({ clienteId: 0, metodoPago: 'EFECTIVO' });
          this.lineas.set([this.lineaVacia()]);
          this.listar();
          this.cargarInventario();
        },
        error: () => this.guardando.set(false)
      });
  }

  fecha(valor?: string): string {
    if (!valor) {
      return '—';
    }
    return new Date(valor).toLocaleString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
