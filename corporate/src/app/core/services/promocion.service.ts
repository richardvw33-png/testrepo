import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse, PagedResponse, IPromocion } from '../models/carwash.models';

@Injectable({ providedIn: 'root' })
export class PromocionService extends ApiService {

  listar(): Observable<PagedResponse<IPromocion>> {
    return this.getList('promocion');
  }

  obtenerPorId(id: number): Observable<ApiResponse<IPromocion>> {
    return this.get(`promocion/${id}`);
  }

  registrar(data: IPromocion): Observable<ApiResponse<any>> {
    return this.post('promocion', data);
  }

  actualizar(id: number, data: IPromocion): Observable<ApiResponse<any>> {
    return this.put(`promocion/${id}`, data);
  }

  eliminar(id: number): Observable<ApiResponse<any>> {
    return this.delete(`promocion/${id}`);
  }
}
