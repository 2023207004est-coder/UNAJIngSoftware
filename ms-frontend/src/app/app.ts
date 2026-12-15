import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LoadingService } from './services/loading.service';
import { NotificacionService } from './services/notificacion.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, DatePipe],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly loading = inject(LoadingService);
  protected readonly notificacion = inject(NotificacionService);
  protected readonly menuAbierto = signal(false);
  protected readonly hoy = new Date();

  protected readonly menu = [
    { ruta: '/', nombre: 'Dashboard', ico: '📊', exacto: true },
    { ruta: '/clientes', nombre: 'Clientes', ico: '👤', exacto: false },
    { ruta: '/proveedores', nombre: 'Proveedores', ico: '🚚', exacto: false },
    { ruta: '/productos', nombre: 'Productos', ico: '📦', exacto: false },
    { ruta: '/inventario', nombre: 'Inventario', ico: '🏬', exacto: false },
    { ruta: '/compras', nombre: 'Compras', ico: '🛒', exacto: false },
    { ruta: '/ventas', nombre: 'Ventas', ico: '💰', exacto: false },
    { ruta: '/caja', nombre: 'Caja', ico: '🏦', exacto: false }
  ];

  protected alternarMenu(): void {
    this.menuAbierto.update((abierto) => !abierto);
  }

  protected cerrarMenu(): void {
    this.menuAbierto.set(false);
  }
}
