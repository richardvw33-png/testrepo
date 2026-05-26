import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { OpcionService } from 'src/app/core/services/opcion.service';
import { NotificationService } from 'src/app/core/services/notification.service';
import { OpcionComponent } from '../opcion/opcion.component';
import { ngxCsv } from 'ngx-csv/ngx-csv';
import Swal from 'sweetalert2';
import { IOpcion } from 'src/app/core/models/carwash.models';

@Component({ selector: 'app-opcion-lista', templateUrl: './opcion-lista.component.html' })
export class OpcionListaComponent implements OnInit {
  lista: IOpcion[] = [];
  listaFiltrada: IOpcion[] = [];
  listaPaginada: IOpcion[] = [];
  loading = false;
  busqueda = '';

  // Paginación
  page = 1;
  pageSize = 10;

  constructor(
    private svc: OpcionService, 
    private modal: NgbModal,
    private notify: NotificationService
  ) {}

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.loading = true;
    this.svc.listarTodas().subscribe({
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
      ? this.lista.filter(o =>
          (o.nombre ?? '').toLowerCase().includes(q) ||
          (o.descripcion ?? '').toLowerCase().includes(q))
      : [...this.lista];
    
    this.page = 1;
    this.actualizarPagina();
  }

  actualizarPagina(): void {
    const start = (this.page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.listaPaginada = this.listaFiltrada.slice(start, end);
  }

  abrirModal(item?: IOpcion): void {
    const ref = this.modal.open(OpcionComponent, { size: 'lg', centered: true, backdrop: 'static' });
    if (item) ref.componentInstance.item = item;
    // Pasar padres filtrando solo los que no tienen padre (menú raíz)
    ref.componentInstance.padres = this.lista.filter(x => !x.idPadre || x.idPadre === 0);
    
    ref.result.then(() => {
      this.cargar();
      this.notify.success(item ? 'Opción actualizada correctamente' : 'Opción creada correctamente');
    }, () => {});
  }

  eliminar(item: IOpcion): void {
    Swal.fire({
      title: '¿Eliminar opción?', text: item.nombre,
      icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar', confirmButtonColor: '#d33'
    }).then(r => {
      if (r.isConfirmed) {
        this.svc.eliminar(item.idOpcion).subscribe({
          next: res => { 
            this.cargar(); 
            this.notify.success('Opción eliminada correctamente');
          }
        });
      }
    });
  }

  exportarCSV(): void {
    const data = this.listaFiltrada.map(o => ({
      Nombre: o.nombre,
      Icono: o.icono,
      Ruta: o.controller,
      Orden: o.orden,
      Estado: o.flagActivo ? 'Activa' : 'Inactiva'
    }));

    const options = { 
      fieldSeparator: ',',
      headers: ["Nombre", "Icono", "Ruta", "Orden", "Estado"]
    };
 
    new ngxCsv(data, 'Reporte_Opciones_' + new Date().getTime(), options);
  }
}
