import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse, PagedResponse, IOpcion } from '../models/carwash.models';

@Injectable({ providedIn: 'root' })
export class OpcionService extends ApiService {

  listar(idPadre = 0): Observable<PagedResponse<IOpcion>> {
    return this.getList(`opcion?idPadre=${idPadre}`);
  }

  listarTodas(): Observable<PagedResponse<IOpcion>> {
    return this.getList('opcion');
  }

  obtenerPorId(id: number): Observable<ApiResponse<IOpcion>> {
    return this.get(`opcion/${id}`);
  }

  registrar(data: IOpcion): Observable<ApiResponse<any>> {
    return this.post('opcion', data);
  }

  actualizar(id: number, data: IOpcion): Observable<ApiResponse<any>> {
    return this.put(`opcion/${id}`, data);
  }

  eliminar(id: number): Observable<ApiResponse<any>> {
    return this.delete(`opcion/${id}`);
  }
}
