import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse, PagedResponse } from '../models/carwash.models';

@Injectable({ providedIn: 'root' })
export class MaestraService extends ApiService {

  listarMaestras(): Observable<PagedResponse<any>> {
    return this.getList('maestra');
  }

  listarArgus(idMaestra = 0): Observable<PagedResponse<any>> {
    return this.getList(`maestra/argu?idMaestra=${idMaestra}`);
  }

  registrarArgu(data: any): Observable<ApiResponse<any>> {
    return this.post('maestra/argu', data);
  }

  actualizarArgu(id: number, data: any): Observable<ApiResponse<any>> {
    return this.put(`maestra/argu/${id}`, data);
  }

  eliminarArgu(id: number): Observable<ApiResponse<any>> {
    return this.delete(`maestra/argu/${id}`);
  }
}
