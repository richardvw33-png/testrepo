import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiResponse, PagedResponse, IUsuario } from '../models/carwash.models';

@Injectable({ providedIn: 'root' })
export class UsuarioService extends ApiService {

  listar(): Observable<PagedResponse<IUsuario>> {
    return this.getList('usuario');
  }

  obtenerPorId(id: number): Observable<ApiResponse<IUsuario>> {
    return this.get(`usuario/${id}`);
  }

  registrar(data: IUsuario): Observable<ApiResponse<any>> {
    return this.post('usuario', data);
  }

  actualizar(id: number, data: IUsuario): Observable<ApiResponse<any>> {
    return this.put(`usuario/${id}`, data);
  }

  eliminar(id: number): Observable<ApiResponse<any>> {
    return this.delete(`usuario/${id}`);
  }
}
