import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Cliente } from '../../models/cliente';
import { ClienteService } from '../../services/cliente.service';
import { NotificacionService } from '../../services/notificacion.service';

@Component({
  selector: 'app-cliente-page',
  imports: [ReactiveFormsModule],
  templateUrl: './cliente-page.html'
})
export class ClientePage implements OnInit {
  private readonly service = inject(ClienteService);
  private readonly notificacion = inject(NotificacionService);
  private readonly fb = inject(FormBuilder);

  readonly clientes = signal<Cliente[]>([]);
  readonly editandoId = signal<number | null>(null);
  readonly busqueda = signal('');

  readonly filtrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    if (!texto) {
      return this.clientes();
    }
    return this.clientes().filter((c) =>
      `${c.nombre} ${c.documento} ${c.email} ${c.telefono}`.toLowerCase().includes(texto)
    );
  });

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(120)]],
    documento: ['', [Validators.required, Validators.maxLength(20)]],
    email: ['', [Validators.email]],
    telefono: ['', [Validators.maxLength(20)]],
    direccion: ['', [Validators.maxLength(180)]]
  });

  ngOnInit(): void {
    this.listar();
  }

  listar(): void {
    this.service.listar().subscribe({
      next: (data) => this.clientes.set(data),
      error: () => this.clientes.set([])
    });
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const cliente: Cliente = this.form.getRawValue();
    const id = this.editandoId();
    const peticion = id ? this.service.actualizar(id, cliente) : this.service.guardar(cliente);

    peticion.subscribe({
      next: () => {
        this.notificacion.exito(id ? 'Cliente actualizado' : 'Cliente registrado');
        this.cancelar();
        this.listar();
      },
      error: () => {}
    });
  }

  editar(cliente: Cliente): void {
    this.editandoId.set(cliente.id ?? null);
    this.form.setValue({
      nombre: cliente.nombre ?? '',
      documento: cliente.documento ?? '',
      email: cliente.email ?? '',
      telefono: cliente.telefono ?? '',
      direccion: cliente.direccion ?? ''
    });
  }

  eliminar(cliente: Cliente): void {
    if (!cliente.id || !confirm(`¿Eliminar el cliente "${cliente.nombre}"?`)) {
      return;
    }
    this.service.eliminar(cliente.id).subscribe({
      next: () => {
        this.notificacion.exito('Cliente eliminado');
        this.listar();
      },
      error: () => {}
    });
  }

  cancelar(): void {
    this.editandoId.set(null);
    this.form.reset({ nombre: '', documento: '', email: '', telefono: '', direccion: '' });
  }
}
