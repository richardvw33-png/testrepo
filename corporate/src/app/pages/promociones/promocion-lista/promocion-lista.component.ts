import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PromocionService } from 'src/app/core/services/promocion.service';
import { NotificationService } from 'src/app/core/services/notification.service';
import { PromocionComponent } from '../promocion/promocion.component';
import { ngxCsv } from 'ngx-csv/ngx-csv';
import Swal from 'sweetalert2';
import { IPromocion } from 'src/app/core/models/carwash.models';

@Component({ selector: 'app-promocion-lista', templateUrl: './promocion-lista.component.html' })
export class PromocionListaComponent implements OnInit {
  lista: IPromocion[] = [];
  listaFiltrada: IPromocion[] = [];
  listaPaginada: IPromocion[] = [];
  loading = false;
  busqueda = '';

  // Paginación
  page = 1;
  pageSize = 10;

  constructor(
    private svc: PromocionService, 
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
      ? this.lista.filter(p =>
          (p.nombre ?? '').toLowerCase().includes(q) ||
          (p.descripcion ?? '').toLowerCase().includes(q))
      : [...this.lista];
    
    this.page = 1;
    this.actualizarPagina();
  }

  actualizarPagina(): void {
    const start = (this.page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.listaPaginada = this.listaFiltrada.slice(start, end);
  }

  abrirModal(item?: IPromocion): void {
    const ref = this.modal.open(PromocionComponent, { size: 'lg', centered: true, backdrop: 'static' });
    if (item) ref.componentInstance.item = item;
    ref.result.then(refresh => { 
      if (refresh) {
        this.cargar();
        this.notify.success(item ? 'Campaña actualizada correctamente' : 'Campaña registrada con éxito');
      }
    }, () => {});
  }

  exportarCSV(): void {
    const data = this.listaFiltrada.map(p => ({
      Nombre: p.nombre,
      Tipo: p.nombreTipoDescuento,
      Valor: p.valorDescuento,
      Inicio: p.fechaInicio,
      Fin: p.fechaFin,
      Estado: p.flagActivo ? 'Vigente' : 'Inactiva'
    }));

    const options = { 
      fieldSeparator: ',',
      headers: ["Nombre", "Tipo", "Valor", "Inicio", "Fin", "Estado"]
    };
 
    new ngxCsv(data, 'Reporte_Campañas_' + new Date().getTime(), options);
  }

  toggleEstado(item: IPromocion): void {
    const nuevoEstado = !item.flagActivo;
    const updatePayload: IPromocion = { ...item, flagActivo: nuevoEstado, audUsuario: 1 };
    this.svc.actualizar(item.idPromocion, updatePayload).subscribe({
      next: res => {
        if (res.success) {
          item.flagActivo = nuevoEstado;
          this.notify.success(`Campaña ${nuevoEstado ? 'activada' : 'desactivada'}`);
        } else {
          this.notify.error(res.message);
        }
      }
    });
  }
}
