import { IAuthOpcion, IAuthUsuario } from 'src/app/core/models/carwash.models';

export class User {
  token?:   string;
  usuario?: IAuthUsuario;
  opciones?: IAuthOpcion[];
}
