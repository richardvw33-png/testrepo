import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse, PagedResponse, IRol, IRolOpcion } from '../models/carwash.models';

@Injectable({ providedIn: 'root' })
export class RolService extends ApiService {

  listar(): Observable<PagedResponse<IRol>> {
    return this.getList('rol');
  }

  obtenerPorId(id: number): Observable<ApiResponse<IRol>> {
    return this.get(`rol/${id}`);
  }

  registrar(data: IRol): Observable<ApiResponse<any>> {
    return this.post('rol', data);
  }

  actualizar(id: number, data: IRol): Observable<ApiResponse<any>> {
    return this.put(`rol/${id}`, data);
  }

  eliminar(id: number): Observable<ApiResponse<any>> {
    return this.delete(`rol/${id}`);
  }

  listarOpcionesRol(idRol: number): Observable<PagedResponse<IRolOpcion>> {
    return this.getList(`rolOpcion/${idRol}`);
  }

  guardarOpciones(idRol: number, opciones: number[], audUsuario: number): Observable<ApiResponse<any>> {
    return this.put('rolOpcion', { idRol, opciones, audUsuario });
  }
}
