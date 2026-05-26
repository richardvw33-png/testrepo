import { Injectable } from '@angular/core';
import { IAuthUsuario } from '../models/carwash.models';

const TOKEN_KEY = 'cw_token';
const USER_KEY = 'cw_usuario';

@Injectable({
  providedIn: 'root'
})
export class TokenStorageService {
  constructor() { }

  signOut(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem('cw_opciones');
  }

  public saveToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  }

  public getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  public saveUser(user: IAuthUsuario): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  public getUser(): IAuthUsuario | null {
    const user = localStorage.getItem(USER_KEY);    
    if (user) {
      return JSON.parse(user) as IAuthUsuario;
    }
    return null;
  }

  public getIdUsuario(): number {
    return this.getUser()?.idUsuario ?? 0;
  }
}
