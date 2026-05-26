import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse, PagedResponse, IPedido, IPedidoDetalle } from '../models/carwash.models';

@Injectable({ providedIn: 'root' })
export class PedidoService extends ApiService {

  listar(idPedido = 0, idCliente = 0, idEstado = 0): Observable<PagedResponse<IPedido>> {
    return this.getList(`pedido?idPedido=${idPedido}&idCliente=${idCliente}&idEstadoPedido=${idEstado}`);
  }

  obtenerPorId(id: number): Observable<ApiResponse<IPedido>> {
    return this.get(`pedido/${id}`);
  }

  obtenerSiguienteCodigo(): Observable<ApiResponse<string>> {
    return this.get('pedido/siguienteCodigo');
  }

  registrar(data: any): Observable<ApiResponse<any>> {
    return this.post('pedido', data);
  }

  actualizarEstado(idPedido: number, idEstado: number, audUsuario: number): Observable<ApiResponse<any>> {
    return this.patch(`pedido/${idPedido}/estado`, { idEstadoPedido: idEstado, audUsuario });
  }

  eliminar(id: number): Observable<ApiResponse<any>> {
    return this.delete(`pedido/${id}`);
  }

  obtenerDetalle(idPedido: number): Observable<PagedResponse<IPedidoDetalle>> {
    return this.getList(`pedido/${idPedido}/detalle`);
  }

  registrarDetalle(idPedido: number, data: IPedidoDetalle): Observable<ApiResponse<any>> {
    return this.post(`pedido/${idPedido}/detalle`, data);
  }
}
