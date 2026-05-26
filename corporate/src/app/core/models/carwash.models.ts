export interface IAuthUsuario {
  idUsuario: number;
  username:  string;
  nombre:    string;
  idRol:     number;
  rol:       string;
}

export interface IAuthOpcion {
  idOpcion:    number;
  nombre:      string;
  idPadre:     number;
  descripcion: string;
  controller:  string;
  icono:       string;
  orden:       number;
}

export interface ILoginResponse {
  success:  boolean;
  message:  string;
  data: {
    token:   string;
    usuario: IAuthUsuario;
    opciones: IAuthOpcion[];
  } | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data:    T;
}

export interface PagedResponse<T> {
  success:    boolean;
  message:    string;
  data:       T[];
  page:       number;
  pageSize:   number;
  totalCount: number;
}

// Entity Interfaces with Audit Fields
export interface IUsuario {
  idUsuario: number;
  username: string;
  nombre: string;
  apellido: string;
  idRol: number;
  idArea: number;
  idTipoUsuario: number;
  nombreEmpresa?: string;
  nroRuc?: string;
  flagActivo: boolean;
  fechaUltimoAcceso?: string;
  flagCorreoCredencial?: boolean;
  rol?: string;
  password?: string;
  audUsuario?: number;
}

export interface IRol {
  idRol: number;
  nombre: string;
  descripcion: string;
  idTipoUsuario: number;
  flagActivo: boolean;
  audUsuario?: number;
}

export interface IRolOpcion {
  idRol: number;
  idOpcion: number;
  nombre: string;
  idPadre: number;
  descripcion: string;
  controller: string;
  accion: string;
  icono: string;
  orden: number;
  flagActivo: boolean;
  audUsuario?: number;
}

export interface ICliente {
  idCliente: number;
  nombre: string;
  apellido: string;
  tipoDocumento: number;
  nroDocumento: string;
  telefono: string;
  email: string;
  direccion: string;
  flagRecurrente: boolean;
  flagActivo: boolean;
  audFechaRegistro?: string;
  audUsuario?: number;
}

export interface IVehiculo {
  idVehiculo: number;
  idCliente: number;
  placa: string;
  marca: string;
  modelo: string;
  anio: number;
  color: string;
  idTipoVehiculo: number;
  nombreTipoVehiculo?: string;
  observaciones?: string;
  nombreCliente?: string;
  flagActivo: boolean;
  audUsuario?: number;
}

export interface IServicio {
  idServicio: number;
  nombre: string;
  descripcion: string;
  idTipoServicio: number;
  nombreTipoServicio?: string;
  precioBase: number;
  duracionMinutos: number; 
  idTipoVehiculo: number;
  nombreTipoVehiculo?: string;
  flagActivo: boolean;
  audUsuario?: number;
  duracion?: number; // Form compat
}

export interface IPromocion {
  idPromocion: number;
  nombre: string;
  descripcion: string;
  idTipoDescuento: number;
  nombreTipoDescuento?: string;
  valorDescuento: number;
  fechaInicio: string;
  fechaFin: string;
  condiciones: string;
  flagActivo: boolean;
  audUsuario?: number;
  activo?: boolean; // Form compat
}

export interface IPedido {
  idPedido: number;
  codigoPedido: string;
  idCliente: number;
  nombreCliente: string;
  idVehiculo: number;
  placa: string;
  marca: string;
  modelo: string;
  fechaPedido: string;
  fechaEntrega?: string;
  idEstadoPedido: number;
  nombreEstado: string;
  idTipoPago: number;
  nombreTipoPago: string;
  subtotal: number; 
  descuento: number;
  igv: number;
  total: number;
  idEmpleadoAsignado: number;
  nombreEmpleado: string;
  observaciones: string;
  notasInternas?: string;
  audUsuario?: number;
}

export interface IPedidoDetalle {
  idPedidoDetalle: number;
  idPedido: number;
  idServicio: number;
  nombreServicio: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  observaciones: string;
}

export interface IAgenda {
  idAgenda: number;
  idCliente: number;
  nombreCliente: string;
  idVehiculo: number;
  placa: string;
  fechaCita: string;
  idEstadoCita: number;
  nombreEstadoCita: string;
  idServicio: number;
  nombreServicio: string;
  notas: string;
  audUsuario?: number;
}

export interface IMaestra {
  idMaestra: number;
  nombre: string;
  descripcion: string;
  orden: number;
  icono: string;
  flagMantenible: boolean;
}

export interface IMaestraArgu {
  idArgu: number;
  nombre: string;
  abreviado: string;
  descripcion: string;
  idMaestra: number;
  flagActivo: boolean;
}

export interface IOpcion {
  idOpcion: number;
  nombre: string;
  idPadre: number;
  descripcion: string;
  controller: string;
  accion: string;
  icono: string;
  orden: number;
  flagActivo: boolean;
  audUsuario?: number;
}

export interface IDashboard {
  totalPedidos: number;
  totalIngresos: number;
  clientesActivos: number;
  ticketPromedio: number;
  porcentajeRecurrentes: number;
  ventasPorFecha: Array<{ mes: number, total: number, cantidad: number }>;
  distribucionServicios: Array<{ tipoServicio: string, cantidad: number }>;
  top5Clientes: Array<{ cliente: string, totalGastado: number, cantidad: number }>;
  pedidosPorEstado: Array<{ estado: string, cantidad: number }>;
}

export interface IReporteVenta {
  idPedido: number;
  codigoPedido: string;
  fechaPedido: string;
  nombreCliente: string;
  placa: string;
  nombreServicio: string;
  tipoServicio: string;
  cantidad: number;
  precioUnitario: number;
  subtotalDetalle: number;
  estadoPedido: string;
  tipoPago: string;
  totalPedido: number;
}

export interface ITicket {
  idTicket: number;
  codigoTicket: string;
  idTipoTicket: number;
  nombreTipoTicket: string;
  idEstadoTicket: number;
  nombreEstadoTicket: string;
  idPrioridad: number;
  nombrePrioridad: string;
  asunto: string;
  descripcion: string;
  idCliente: number;
  nombreCliente: string;
  idPedido: number;
  codigoPedido: string;
  idVehiculo: number;
  idUsuarioReporta: number;
  nombreReportador: string;
  idUsuarioAsignado: number;
  nombreAsignado: string;
  fechaResolucion?: string;
  audFechaRegistro: string;
  flagActivo: boolean;
}

export interface ITicketHistorial {
  idTicketHistorial: number;
  idTicket: number;
  idEstadoAnterior: number;
  nombreEstadoAnterior: string;
  idEstadoNuevo: number;
  nombreEstadoNuevo: string;
  comentario: string;
  audUsuarioRegistro: number;
  nombreUsuario: string;
  audFechaRegistro: string;
}
