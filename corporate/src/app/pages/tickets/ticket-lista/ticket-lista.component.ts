import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TicketService } from 'src/app/core/services/ticket.service';
import { NotificationService } from 'src/app/core/services/notification.service';
import { TicketFormularioComponent } from '../ticket-formulario/ticket-formulario.component';
import { TicketDetalleComponent } from '../ticket-detalle/ticket-detalle.component';
import { ITicket } from 'src/app/core/models/carwash.models';

@Component({
  selector: 'app-ticket-lista',
  templateUrl: './ticket-lista.component.html'
})
export class TicketListaComponent implements OnInit {
  lista: ITicket[] = [];
  listaFiltrada: ITicket[] = [];
  listaPaginada: ITicket[] = [];
  loading = false;
  busqueda = '';

  // Filtros
  idTipo = 0;
  idEstado = 0;

  // Paginación
  page = 1;
  pageSize = 10;

  // Breadcrumbs
  breadcrumbItems = [
    { label: 'Atención al Cliente' },
    { label: 'Gestión de Tickets', active: true }
  ];

  constructor(
    private svc: TicketService, 
    private modal: NgbModal,
    private notify: NotificationService
  ) {}

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.loading = true;
    this.svc.listar(this.idTipo, this.idEstado).subscribe({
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
      ? this.lista.filter(t =>
          t.codigoTicket.toLowerCase().includes(q) ||
          t.asunto.toLowerCase().includes(q) ||
          (t.nombreCliente && t.nombreCliente.toLowerCase().includes(q)) ||
          t.nombreTipoTicket.toLowerCase().includes(q))
      : [...this.lista];
    
    this.page = 1;
    this.actualizarPagina();
  }

  actualizarPagina(): void {
    const start = (this.page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.listaPaginada = this.listaFiltrada.slice(start, end);
  }

  formatCliente(val: string | null): string {
    if (!val || val.trim() === ',' || val.trim() === '') return 'Sin especificar';
    return val;
  }

  nuevoTicket(): void {
    const ref = this.modal.open(TicketFormularioComponent, { size: 'lg', centered: true, backdrop: 'static' });
    ref.result.then(res => {
      if (res) {
        this.cargar();
        this.notify.success('Ticket registrado correctamente');
      }
    }, () => {});
  }

  verDetalle(item: ITicket, tab: number = 1): void {
    const ref = this.modal.open(TicketDetalleComponent, { size: 'xl', centered: true, backdrop: 'static' });
    ref.componentInstance.idTicket = item.idTicket;
    ref.componentInstance.activeTab = tab;
    ref.result.then(res => {
      if (res) {
        this.cargar();
      }
    }, () => {});
  }

  getPrioridadClass(id: number): string {
    switch (id) {
      case 20201: return 'bg-info-subtle text-info';
      case 20202: return 'bg-warning-subtle text-warning';
      case 20203: return 'bg-danger-subtle text-danger';
      default: return 'bg-secondary-subtle text-secondary';
    }
  }

  getEstadoClass(id: number): string {
    switch (id) {
      case 20101: return 'bg-danger';
      case 20102: return 'bg-info';
      case 20103: return 'bg-warning';
      case 20104: return 'bg-success';
      case 20105: return 'bg-secondary';
      default: return 'bg-dark';
    }
  }
}
