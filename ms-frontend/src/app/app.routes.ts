import { Routes } from '@angular/router';
import { CategoriaPage } from './pages/categoria/categoria-page';
import { ProductoPage } from './pages/producto/producto-page';
import { DashboardPage } from './pages/dashboard/dashboard-page';
import { ClientePage } from './pages/cliente/cliente-page';
import { ProveedorPage } from './pages/proveedor/proveedor-page';
import { InventarioPage } from './pages/inventario/inventario-page';
import { CompraPage } from './pages/compra/compra-page';
import { VentaPage } from './pages/venta/venta-page';
import { CajaPage } from './pages/caja/caja-page';

export const routes: Routes = [
  { path: '', component: DashboardPage },
  { path: 'clientes', component: ClientePage },
  { path: 'proveedores', component: ProveedorPage },
  { path: 'productos', component: ProductoPage },
  { path: 'inventario', component: InventarioPage },
  { path: 'compras', component: CompraPage },
  { path: 'ventas', component: VentaPage },
  { path: 'caja', component: CajaPage },
  { path: 'categorias', component: CategoriaPage },
  { path: '**', redirectTo: '' }
];
