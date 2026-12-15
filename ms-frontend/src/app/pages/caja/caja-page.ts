import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MovimientoCaja, SaldoCaja } from '../../models/caja';
import { CajaService } from '../../services/caja.service';
import { NotificacionService } from '../../services/notificacion.service';

@Component({
  selector: 'app-caja-page',
  imports: [ReactiveFormsModule, DecimalPipe],
  templateUrl: './caja-page.html'
})
export class CajaPage implements OnInit {
  private readonly service = inject(CajaService);
  private readonly notificacion = inject(NotificacionService);
  private readonly fb = inject(FormBuilder);

  readonly saldo = signal<SaldoCaja>({ saldo: 0, totalIngresos: 0, totalEgresos: 0 });
  readonly movimientos = signal<MovimientoCaja[]>([]);

  readonly ingresos = computed(() =>
    this.movimientos().filter((m) => m.tipo === 'INGRESO').reduce((total, m) => total + m.monto, 0)
  );
  readonly egresos = computed(() =>
    this.movimientos().filter((m) => m.tipo === 'EGRESO').reduce((total, m) => total + m.monto, 0)
  );

  readonly form = this.fb.nonNullable.group({
    tipo: ['INGRESO', [Validators.required]],
    monto: [0, [Validators.required, Validators.min(0.01)]],
    concepto: ['', [Validators.required, Validators.maxLength(150)]],
    referencia: ['', [Validators.maxLength(60)]]
  });

  ngOnInit(): void {
    this.cargarSaldo();
    this.listarMovimientos();
  }

  cargarSaldo(): void {
    this.service.saldo().subscribe({
      next: (data) => this.saldo.set(data),
      error: () => this.saldo.set({ saldo: 0, totalIngresos: 0, totalEgresos: 0 })
    });
  }

  listarMovimientos(): void {
    this.service.movimientos().subscribe({
      next: (data) => this.movimientos.set(data),
      error: () => this.movimientos.set([])
    });
  }

  registrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const datos = this.form.getRawValue();
    this.service
      .registrar({
        tipo: datos.tipo as 'INGRESO' | 'EGRESO',
        monto: datos.monto,
        concepto: datos.concepto,
        referencia: datos.referencia
      })
      .subscribe({
      next: () => {
        this.notificacion.exito('Movimiento de caja registrado');
        this.form.reset({ tipo: 'INGRESO', monto: 0, concepto: '', referencia: '' });
        this.cargarSaldo();
        this.listarMovimientos();
      },
      error: () => {}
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
