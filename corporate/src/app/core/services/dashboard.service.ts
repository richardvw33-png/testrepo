import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse, PagedResponse, IDashboard, IReporteVenta } from '../models/carwash.models';

@Injectable({ providedIn: 'root' })
export class DashboardService extends ApiService {

  obtenerDashboard(anio: string, idPeriodo: number): Observable<ApiResponse<IDashboard>> {
    return this.get(`dashboard?anio=${anio}&idPeriodo=${idPeriodo}`);
  }

  obtenerReporteVentas(fechaInicio: string, fechaFin: string, idCliente = 0, idTipoServicio = 0, idEstado = 0): Observable<PagedResponse<IReporteVenta>> {
    return this.getList(
      `reporte/ventas?fechaInicio=${fechaInicio}&fechaFin=${fechaFin}&idCliente=${idCliente}&idTipoServicio=${idTipoServicio}&idEstadoPedido=${idEstado}`
    );
  }
}
