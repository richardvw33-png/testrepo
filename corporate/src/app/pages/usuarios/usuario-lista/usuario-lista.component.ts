import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { UsuarioService } from 'src/app/core/services/usuario.service';
import { NotificationService } from 'src/app/core/services/notification.service';
import { UsuarioComponent } from '../usuario/usuario.component';
import { ngxCsv } from 'ngx-csv/ngx-csv';
import Swal from 'sweetalert2';
import { IUsuario } from 'src/app/core/models/carwash.models';

@Component({ selector: 'app-usuario-lista', templateUrl: './usuario-lista.component.html' })
export class UsuarioListaComponent implements OnInit {
  lista: IUsuario[] = [];
  listaFiltrada: IUsuario[] = [];
  listaPaginada: IUsuario[] = [];
  loading = false;
  busqueda = '';

  // Paginación
  page = 1;
  pageSize = 10;

  constructor(
    private svc: UsuarioService, 
    private modal: NgbModal,
    private notify: NotificationService
  ) {}

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.loading = true;
    this.svc.listar().subscribe({
      next: r => { 
        this.lista = r.data ?? []; 
        this.filtrar(); 
        this.loading = false; 
      },
      error: () => this.loading = false
    });
  }

  filtrar(): void {
    const q = this.busqueda.toLowerCase().trim();
    this.listaFiltrada = q
      ? this.lista.filter(u =>
          (u.nombre ?? '').toLowerCase().includes(q) ||
          (u.apellido ?? '').toLowerCase().includes(q) ||
          (u.username ?? '').toLowerCase().includes(q) ||
          (u.rol ?? '').toLowerCase().includes(q))
      : [...this.lista];
    
    this.page = 1;
    this.actualizarPagina();
  }

  actualizarPagina(): void {
    const start = (this.page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.listaPaginada = this.listaFiltrada.slice(start, end);
  }

  abrirModal(item?: IUsuario): void {
    const ref = this.modal.open(UsuarioComponent, { size: 'lg', centered: true, backdrop: 'static' });
    if (item) ref.componentInstance.item = item;
    ref.result.then(res => {
      if (res) {
        this.cargar();
        this.notify.success(item ? 'Usuario actualizado correctamente' : 'Usuario registrado con éxito');
      }
    }, () => {});
  }

  eliminar(item: IUsuario): void {
    Swal.fire({ 
      title: '¿Eliminar usuario?', 
      text: item.username, 
      icon: 'warning',
      showCancelButton: true, 
      confirmButtonText: 'Sí, eliminar', 
      cancelButtonText: 'Cancelar', 
      confirmButtonColor: '#d33' 
    }).then(r => {
      if (r.isConfirmed) {
        this.svc.eliminar(item.idUsuario).subscribe({
          next: res => { 
            this.cargar(); 
            this.notify.success('Usuario eliminado correctamente');
          }
        });
      }
    });
  }

  exportarCSV(): void {
    const data = this.listaFiltrada.map(u => ({
      Usuario: u.username,
      Nombre: u.nombre,
      Apellido: u.apellido || '',
      Empresa: u.nombreEmpresa || '',
      Rol: u.rol,
      Estado: u.flagActivo ? 'Activo' : 'Inactivo'
    }));

    const options = { 
      fieldSeparator: ',',
      headers: ["Usuario", "Nombre", "Apellido", "Empresa", "Rol", "Estado"]
    };
 
    new ngxCsv(data, 'Reporte_Usuarios_' + new Date().getTime(), options);
  }
}
