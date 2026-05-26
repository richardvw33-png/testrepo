import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { GlobalComponent } from '../../global-component';
import { ILoginResponse, IAuthUsuario, IAuthOpcion } from '../models/carwash.models';
import { TokenStorageService } from './token-storage.service';

const AUTH_API = GlobalComponent.AUTH_API;

export interface IUserData {
  token: string;
  usuario: IAuthUsuario;
  opciones: IAuthOpcion[];
}

@Injectable({ providedIn: 'root' })
export class AuthenticationService {

  constructor(private http: HttpClient, private tokenStorage: TokenStorageService) {}

  login(email: string, password: string): Observable<IUserData> {
    return this.http.post<ILoginResponse>(`${AUTH_API}login`, { email, password }).pipe(
      map(res => {
        if (res.success && res.data) {
          const user: IUserData = {
            token:   res.data.token,
            usuario: res.data.usuario,
            opciones: res.data.opciones,
          };
          this.tokenStorage.saveToken(user.token);
          this.tokenStorage.saveUser(user.usuario);
          localStorage.setItem('cw_opciones', JSON.stringify(user.opciones));
          return user;
        }
        throw new Error(res.message || 'Credenciales incorrectas.');
      })
    );
  }

  logout(): void {
    this.tokenStorage.signOut();
  }

  getToken(): string | null {
    return this.tokenStorage.getToken();
  }

  getUsuario(): IAuthUsuario | null {
    return this.tokenStorage.getUser();
  }

  getIdUsuario(): number {
    return this.tokenStorage.getIdUsuario();
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}
