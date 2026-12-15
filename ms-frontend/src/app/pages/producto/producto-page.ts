import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Categoria } from '../../models/categoria';
import { Inventario } from '../../models/inventario';
import { Producto } from '../../models/producto';
import { CategoriaService } from '../../services/categoria.service';
import { InventarioService } from '../../services/inventario.service';
import { ProductoService } from '../../services/producto.service';
import { NotificacionService } from '../../services/notificacion.service';
import { GALERIA_PRODUCTOS, imagenProducto } from '../../utils/imagen';

@Component({
  selector: 'app-producto-page',
  imports: [ReactiveFormsModule, DecimalPipe],
  templateUrl: './producto-page.html'
})
export class ProductoPage implements OnInit {
  private readonly service = inject(ProductoService);
  private readonly categoriaService = inject(CategoriaService);
  private readonly inventarioService = inject(InventarioService);
  private readonly notificacion = inject(NotificacionService);
  private readonly fb = inject(FormBuilder);

  readonly productos = signal<Producto[]>([]);
  readonly categorias = signal<Categoria[]>([]);
  readonly inventarios = signal<Inventario[]>([]);
  readonly editandoId = signal<number | null>(null);
  readonly busqueda = signal('');
  readonly categoriaFiltro = signal(0);
  readonly galeria = GALERIA_PRODUCTOS;

  readonly filtrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    const categoria = this.categoriaFiltro();
    return this.productos().filter((p) => {
      const coincideTexto = !texto || p.nombre.toLowerCase().includes(texto);
      const coincideCategoria = !categoria || p.categoriaId === categoria;
      return coincideTexto && coincideCategoria;
    });
  });

  private readonly stockPorProducto = computed(() => {
    const mapa = new Map<number, number>();
    for (const item of this.inventarios()) {
      mapa.set(item.productoId, item.stock);
    }
    return mapa;
  });

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(120)]],
    precio: [0, [Validators.required, Validators.min(0.1)]],
    categoriaId: [0, [Validators.required, Validators.min(1)]],
    imagenUrl: ['']
  });

  ngOnInit(): void {
    this.listar();
    this.categoriaService.listar().subscribe({
      next: (data) => this.categorias.set(data),
      error: () => this.categorias.set([])
    });
    this.cargarInventario();
  }

  listar(): void {
    this.service.listar().subscribe({
      next: (data) => this.productos.set(data),
      error: () => this.productos.set([])
    });
  }

  cargarInventario(): void {
    this.inventarioService.listar().subscribe({
      next: (data) => this.inventarios.set(data),
      error: () => this.inventarios.set([])
    });
  }

  imagen(producto?: Producto): string {
    return imagenProducto(producto);
  }

  stock(producto: Producto): number | null {
    const valor = this.stockPorProducto().get(producto.id ?? -1);
    return valor === undefined ? null : valor;
  }

  nombreCategoria(id: number): string {
    return this.categorias().find((c) => c.id === id)?.nombre ?? 'Sin categoría';
  }

  seleccionarImagen(url: string): void {
    this.form.patchValue({ imagenUrl: url });
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const producto: Producto = this.form.getRawValue();
    const id = this.editandoId();
    const peticion = id ? this.service.actualizar(id, producto) : this.service.guardar(producto);

    peticion.subscribe({
      next: () => {
        this.notificacion.exito(id ? 'Producto actualizado' : 'Producto registrado');
        this.cancelar();
        this.listar();
      },
      error: () => {}
    });
  }

  editar(producto: Producto): void {
    this.editandoId.set(producto.id ?? null);
    this.form.setValue({
      nombre: producto.nombre,
      precio: producto.precio,
      categoriaId: producto.categoriaId,
      imagenUrl: producto.imagenUrl ?? ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  eliminar(producto: Producto): void {
    if (!producto.id || !confirm(`¿Eliminar el producto "${producto.nombre}"?`)) {
      return;
    }
    this.service.eliminar(producto.id).subscribe({
      next: () => {
        this.notificacion.exito('Producto eliminado');
        this.listar();
      },
      error: () => {}
    });
  }

  cancelar(): void {
    this.editandoId.set(null);
    this.form.reset({ nombre: '', precio: 0, categoriaId: 0, imagenUrl: '' });
  }
}
