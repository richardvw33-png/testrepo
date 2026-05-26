import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { RolService } from 'src/app/core/services/rol.service';
import { NotificationService } from 'src/app/core/services/notification.service';
import { RolComponent } from '../rol/rol.component';
import { ngxCsv } from 'ngx-csv/ngx-csv';
import Swal from 'sweetalert2';
import { IRol } from 'src/app/core/models/carwash.models';

@Component({ selector: 'app-rol-lista', templateUrl: './rol-lista.component.html' })
export class RolListaComponent implements OnInit {
  lista: IRol[] = [];
  listaFiltrada: IRol[] = [];
  listaPaginada: IRol[] = [];
  loading = false;
  busqueda = '';

  // Paginación
  page = 1;
  pageSize = 10;

  constructor(
    private svc: RolService, 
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
      ? this.lista.filter(r =>
          (r.nombre ?? '').toLowerCase().includes(q) ||
          (r.descripcion ?? '').toLowerCase().includes(q))
      : [...this.lista];
    
    this.page = 1;
    this.actualizarPagina();
  }

  actualizarPagina(): void {
    const start = (this.page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.listaPaginada = this.listaFiltrada.slice(start, end);
  }

  abrirModal(item?: IRol): void {
    const ref = this.modal.open(RolComponent, { size: 'lg', centered: true, backdrop: 'static' });
    if (item) ref.componentInstance.item = item;
    ref.result.then(() => {
      this.cargar();
      this.notify.success(item ? 'Rol actualizado correctamente' : 'Rol creado correctamente');
    }, () => {});
  }

  eliminar(item: IRol): void {
    Swal.fire({ 
      title: '¿Eliminar rol?', 
      text: item.nombre, 
      icon: 'warning',
      showCancelButton: true, 
      confirmButtonText: 'Sí, eliminar', 
      cancelButtonText: 'Cancelar', 
      confirmButtonColor: '#d33' 
    }).then(r => {
      if (r.isConfirmed) {
        this.svc.eliminar(item.idRol).subscribe({
          next: res => { 
            this.cargar(); 
            this.notify.success('Rol eliminado correctamente');
          }
        });
      }
    });
  }

  exportarCSV(): void {
    const data = this.listaFiltrada.map(r => ({
      Nombre: r.nombre,
      Descripcion: r.descripcion || '',
      TipoUsuario: r.idTipoUsuario === 101 ? 'Administrador' : (r.idTipoUsuario === 102 ? 'Personal' : '—'),
      Estado: r.flagActivo ? 'Activo' : 'Inactivo'
    }));

    const options = { 
      fieldSeparator: ',',
      headers: ["Nombre", "Descripción", "Tipo Usuario", "Estado"]
    };
 
    new ngxCsv(data, 'Reporte_Roles_' + new Date().getTime(), options);
  }
}
