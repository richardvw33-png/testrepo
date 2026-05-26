import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse, ITicket, ITicketHistorial } from '../models/carwash.models';

@Injectable({ providedIn: 'root' })
export class TicketService extends ApiService {

  listar(idTipo: number = 0, idEstado: number = 0): Observable<ApiResponse<ITicket[]>> {
    return this.get(`ticket?idTipo=${idTipo}&idEstado=${idEstado}`);
  }

  obtenerPorId(id: number): Observable<ApiResponse<ITicket>> {
    return this.get(`ticket/${id}`);
  }

  registrar(data: any): Observable<ApiResponse<any>> {
    return this.post('ticket', data);
  }

  actualizarEstado(id: number, data: any): Observable<ApiResponse<any>> {
    return this.put(`ticket/${id}/estado`, data);
  }

  obtenerHistorial(id: number): Observable<ApiResponse<ITicketHistorial[]>> {
    return this.get(`ticket/${id}/historial`);
  }
}
