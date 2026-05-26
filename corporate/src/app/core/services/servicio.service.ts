import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse, PagedResponse, IServicio } from '../models/carwash.models';

@Injectable({ providedIn: 'root' })
export class ServicioService extends ApiService {

  listar(idTipo = 0): Observable<PagedResponse<IServicio>> {
    return this.getList(`servicio?idTipoServicio=${idTipo}`);
  }

  obtenerPorId(id: number): Observable<ApiResponse<IServicio>> {
    return this.get(`servicio/${id}`);
  }

  registrar(data: IServicio): Observable<ApiResponse<any>> {
    return this.post('servicio', data);
  }

  actualizar(id: number, data: IServicio): Observable<ApiResponse<any>> {
    return this.put(`servicio/${id}`, data);
  }

  eliminar(id: number): Observable<ApiResponse<any>> {
    return this.delete(`servicio/${id}`);
  }
}
