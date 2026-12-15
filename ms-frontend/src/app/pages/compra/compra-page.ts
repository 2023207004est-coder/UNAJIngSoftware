import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Compra } from '../../models/compra';
import { Producto } from '../../models/producto';
import { Proveedor } from '../../models/proveedor';
import { CompraService } from '../../services/compra.service';
import { NotificacionService } from '../../services/notificacion.service';
import { ProductoService } from '../../services/producto.service';
import { ProveedorService } from '../../services/proveedor.service';

interface LineaCompra {
  productoId: number;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
}

@Component({
  selector: 'app-compra-page',
  imports: [ReactiveFormsModule, DecimalPipe],
  templateUrl: './compra-page.html'
})
export class CompraPage implements OnInit {
  private readonly service = inject(CompraService);
  private readonly proveedorService = inject(ProveedorService);
  private readonly productoService = inject(ProductoService);
  private readonly notificacion = inject(NotificacionService);
  private readonly fb = inject(FormBuilder);

  readonly compras = signal<Compra[]>([]);
  readonly proveedores = signal<Proveedor[]>([]);
  readonly productos = signal<Producto[]>([]);
  readonly lineas = signal<LineaCompra[]>([this.lineaVacia()]);
  readonly guardando = signal(false);

  readonly total = computed(() =>
    Math.round(
      this.lineas().reduce((suma, l) => suma + l.cantidad * l.precioUnitario, 0) * 100
    ) / 100
  );

  readonly totalMes = computed(() => {
    const ahora = new Date();
    return this.compras()
      .filter((c) => {
        const fecha = c.fecha ? new Date(c.fecha) : null;
        return fecha && fecha.getMonth() === ahora.getMonth() && fecha.getFullYear() === ahora.getFullYear();
      })
      .reduce((suma, c) => suma + (c.total ?? 0), 0);
  });

  readonly form = this.fb.nonNullable.group({
    proveedorId: [0, [Validators.required, Validators.min(1)]],
    metodoPago: ['EFECTIVO', [Validators.required]]
  });

  ngOnInit(): void {
    this.listar();
    this.proveedorService.listar().subscribe({
      next: (data) => this.proveedores.set(data),
      error: () => this.proveedores.set([])
    });
    this.productoService.listar().subscribe({
      next: (data) => this.productos.set(data),
      error: () => this.productos.set([])
    });
  }

  listar(): void {
    this.service.listar().subscribe({
      next: (data) => this.compras.set(data),
      error: () => this.compras.set([])
    });
  }

  private lineaVacia(): LineaCompra {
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

  subtotal(linea: LineaCompra): number {
    return Math.round(linea.cantidad * linea.precioUnitario * 100) / 100;
  }

  registrar(): void {
    const datos = this.form.getRawValue();
    if (datos.proveedorId < 1) {
      this.form.markAllAsTouched();
      this.notificacion.error('Seleccione un proveedor');
      return;
    }
    const detalles = this.lineas().filter((l) => l.productoId > 0 && l.cantidad > 0 && l.precioUnitario > 0);
    if (!detalles.length) {
      this.notificacion.error('Agregue al menos un producto con cantidad y precio');
      return;
    }
    const proveedor = this.proveedores().find((p) => p.id === datos.proveedorId);
    this.guardando.set(true);
    this.service
      .registrar({
        proveedorId: datos.proveedorId,
        proveedorNombre: proveedor?.nombre ?? `Proveedor ${datos.proveedorId}`,
        metodoPago: datos.metodoPago,
        detalles: detalles.map((l) => ({ ...l, subtotal: this.subtotal(l) }))
      })
      .subscribe({
        next: (compra) => {
          this.guardando.set(false);
          this.notificacion.exito(`Compra registrada por S/ ${compra.total.toFixed(2)}. Inventario y caja actualizados.`);
          this.form.reset({ proveedorId: 0, metodoPago: 'EFECTIVO' });
          this.lineas.set([this.lineaVacia()]);
          this.listar();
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
