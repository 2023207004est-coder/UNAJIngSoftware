import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Inventario } from '../../models/inventario';
import { Producto } from '../../models/producto';
import { InventarioService } from '../../services/inventario.service';
import { NotificacionService } from '../../services/notificacion.service';
import { ProductoService } from '../../services/producto.service';
import { imagenProducto } from '../../utils/imagen';

@Component({
  selector: 'app-inventario-page',
  imports: [ReactiveFormsModule],
  templateUrl: './inventario-page.html'
})
export class InventarioPage implements OnInit {
  private readonly service = inject(InventarioService);
  private readonly productoService = inject(ProductoService);
  private readonly notificacion = inject(NotificacionService);
  private readonly fb = inject(FormBuilder);

  readonly inventarios = signal<Inventario[]>([]);
  readonly productos = signal<Producto[]>([]);
  readonly editandoId = signal<number | null>(null);
  readonly busqueda = signal('');

  readonly alertas = computed(() => this.inventarios().filter((i) => i.stock <= i.stockMinimo));
  readonly totalUnidades = computed(() => this.inventarios().reduce((suma, i) => suma + (i.stock ?? 0), 0));
  readonly filtrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    if (!texto) {
      return this.inventarios();
    }
    return this.inventarios().filter((i) => (i.nombreProducto ?? '').toLowerCase().includes(texto));
  });
  readonly maxStock = computed(() =>
    Math.max(10, ...this.inventarios().map((i) => Math.max(i.stock ?? 0, i.stockMinimo ?? 0)))
  );

  readonly form = this.fb.nonNullable.group({
    productoId: [0, [Validators.required, Validators.min(1)]],
    nombreProducto: [''],
    stock: [0, [Validators.required, Validators.min(0)]],
    stockMinimo: [3, [Validators.required, Validators.min(0)]]
  });

  ngOnInit(): void {
    this.listar();
    this.productoService.listar().subscribe({
      next: (data) => this.productos.set(data),
      error: () => this.productos.set([])
    });
  }

  listar(): void {
    this.service.listar().subscribe({
      next: (data) => this.inventarios.set(data),
      error: () => this.inventarios.set([])
    });
  }

  imagen(item: Inventario): string {
    return imagenProducto({ id: item.productoId, nombre: item.nombreProducto });
  }

  porcentaje(item: Inventario): number {
    const maximo = this.maxStock();
    return Math.min(100, Math.round(((item.stock ?? 0) / maximo) * 100));
  }

  cambiarProducto(): void {
    const id = this.form.controls.productoId.value;
    const producto = this.productos().find((p) => p.id === id);
    if (producto) {
      this.form.patchValue({ nombreProducto: producto.nombre });
    }
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const datos = this.form.getRawValue();
    const registro: Inventario = {
      productoId: datos.productoId,
      nombreProducto: datos.nombreProducto || `Producto ${datos.productoId}`,
      stock: datos.stock,
      stockMinimo: datos.stockMinimo
    };
    const id = this.editandoId();
    const peticion = id ? this.service.actualizar(id, registro) : this.service.guardar(registro);

    peticion.subscribe({
      next: () => {
        this.notificacion.exito(id ? 'Inventario actualizado' : 'Stock registrado');
        this.cancelar();
        this.listar();
      },
      error: () => {}
    });
  }

  editar(item: Inventario): void {
    this.editandoId.set(item.id ?? null);
    this.form.setValue({
      productoId: item.productoId,
      nombreProducto: item.nombreProducto ?? '',
      stock: item.stock,
      stockMinimo: item.stockMinimo
    });
  }

  entrada(item: Inventario): void {
    const cantidad = Number(prompt(`Cantidad a INGRESAR para "${item.nombreProducto}"`, '1'));
    if (!cantidad || cantidad <= 0) {
      return;
    }
    this.service.entrada(item.productoId, { cantidad, nombreProducto: item.nombreProducto }).subscribe({
      next: (actualizado) => {
        this.notificacion.exito(`Entrada registrada. Nuevo stock: ${actualizado.stock}`);
        this.listar();
      },
      error: () => {}
    });
  }

  salida(item: Inventario): void {
    const cantidad = Number(prompt(`Cantidad a RETIRAR de "${item.nombreProducto}" (stock ${item.stock})`, '1'));
    if (!cantidad || cantidad <= 0) {
      return;
    }
    this.service.salida(item.productoId, { cantidad, nombreProducto: item.nombreProducto }).subscribe({
      next: (actualizado) => {
        this.notificacion.exito(`Salida registrada. Nuevo stock: ${actualizado.stock}`);
        this.listar();
      },
      error: () => {}
    });
  }

  eliminar(item: Inventario): void {
    if (!item.id || !confirm(`¿Eliminar el registro de inventario de "${item.nombreProducto}"?`)) {
      return;
    }
    this.service.eliminar(item.id).subscribe({
      next: () => {
        this.notificacion.exito('Registro de inventario eliminado');
        this.listar();
      },
      error: () => {}
    });
  }

  cancelar(): void {
    this.editandoId.set(null);
    this.form.reset({ productoId: 0, nombreProducto: '', stock: 0, stockMinimo: 3 });
  }
}
