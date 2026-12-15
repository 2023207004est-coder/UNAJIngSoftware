import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Proveedor } from '../../models/proveedor';
import { ProveedorService } from '../../services/proveedor.service';
import { NotificacionService } from '../../services/notificacion.service';

@Component({
  selector: 'app-proveedor-page',
  imports: [ReactiveFormsModule],
  templateUrl: './proveedor-page.html'
})
export class ProveedorPage implements OnInit {
  private readonly service = inject(ProveedorService);
  private readonly notificacion = inject(NotificacionService);
  private readonly fb = inject(FormBuilder);

  readonly proveedores = signal<Proveedor[]>([]);
  readonly editandoId = signal<number | null>(null);
  readonly busqueda = signal('');

  readonly filtrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    if (!texto) {
      return this.proveedores();
    }
    return this.proveedores().filter((p) =>
      `${p.nombre} ${p.ruc} ${p.email} ${p.telefono}`.toLowerCase().includes(texto)
    );
  });

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(120)]],
    ruc: ['', [Validators.required, Validators.maxLength(20)]],
    email: ['', [Validators.email]],
    telefono: ['', [Validators.maxLength(20)]],
    direccion: ['', [Validators.maxLength(180)]]
  });

  ngOnInit(): void {
    this.listar();
  }

  listar(): void {
    this.service.listar().subscribe({
      next: (data) => this.proveedores.set(data),
      error: () => this.proveedores.set([])
    });
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const proveedor: Proveedor = this.form.getRawValue();
    const id = this.editandoId();
    const peticion = id ? this.service.actualizar(id, proveedor) : this.service.guardar(proveedor);

    peticion.subscribe({
      next: () => {
        this.notificacion.exito(id ? 'Proveedor actualizado' : 'Proveedor registrado');
        this.cancelar();
        this.listar();
      },
      error: () => {}
    });
  }

  editar(proveedor: Proveedor): void {
    this.editandoId.set(proveedor.id ?? null);
    this.form.setValue({
      nombre: proveedor.nombre ?? '',
      ruc: proveedor.ruc ?? '',
      email: proveedor.email ?? '',
      telefono: proveedor.telefono ?? '',
      direccion: proveedor.direccion ?? ''
    });
  }

  eliminar(proveedor: Proveedor): void {
    if (!proveedor.id || !confirm(`¿Eliminar el proveedor "${proveedor.nombre}"?`)) {
      return;
    }
    this.service.eliminar(proveedor.id).subscribe({
      next: () => {
        this.notificacion.exito('Proveedor eliminado');
        this.listar();
      },
      error: () => {}
    });
  }

  cancelar(): void {
    this.editandoId.set(null);
    this.form.reset({ nombre: '', ruc: '', email: '', telefono: '', direccion: '' });
  }
}
