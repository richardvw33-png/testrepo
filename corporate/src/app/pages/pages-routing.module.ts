import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard',   loadChildren: () => import('./dashboard/dashboard.module').then(m => m.DashboardModule) },
  { path: 'clientes',    loadChildren: () => import('./clientes/clientes.module').then(m => m.ClientesModule) },
  { path: 'vehiculos',   loadChildren: () => import('./vehiculos/vehiculos.module').then(m => m.VehiculosModule) },
  { path: 'servicios',   loadChildren: () => import('./servicios/servicios.module').then(m => m.ServiciosModule) },
  { path: 'pedidos',     loadChildren: () => import('./pedidos/pedidos.module').then(m => m.PedidosModule) },
  { path: 'agenda',      loadChildren: () => import('./agendas/agendas.module').then(m => m.AgendasModule) },
  { path: 'promociones', loadChildren: () => import('./promociones/promociones.module').then(m => m.PromocionesModule) },
  { path: 'usuarios',    loadChildren: () => import('./usuarios/usuarios.module').then(m => m.UsuariosModule) },
  { path: 'roles',       loadChildren: () => import('./roles/roles.module').then(m => m.RolesModule) },
  { path: 'reportes',    loadChildren: () => import('./reportes/reportes.module').then(m => m.ReportesModule) },
  { path: 'opciones',    loadChildren: () => import('./opciones/opciones.module').then(m => m.OpcionesModule) },
  { path: 'tickets',     loadChildren: () => import('./tickets/tickets.module').then(m => m.TicketsModule) },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PagesRoutingModule {}
