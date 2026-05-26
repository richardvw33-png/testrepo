import { Component, OnInit, TemplateRef } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PedidoService } from 'src/app/core/services/pedido.service';
import { NotificationService } from 'src/app/core/services/notification.service';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import { ngxCsv } from 'ngx-csv/ngx-csv';
import Swal from 'sweetalert2';
import { IPedido, IPedidoDetalle } from 'src/app/core/models/carwash.models';

@Component({ selector: 'app-pedido-lista', templateUrl: './pedido-lista.component.html' })
export class PedidoListaComponent implements OnInit {
  lista: IPedido[] = [];
  listaFiltrada: IPedido[] = [];
  listaPaginada: IPedido[] = [];
  detalle: IPedidoDetalle[] = [];
  loading = false;
  pedidoSel: IPedido | null = null;
  filtroEstado = 0;
  busqueda = '';

  // Paginación
  page = 1;
  pageSize = 10;

  estadosFiltro = [
    { id: 0, label: 'Todos los estados' }, 
    { id: 501, label: 'Pendiente' },
    { id: 502, label: 'En proceso' }, 
    { id: 503, label: 'Completado' }, 
    { id: 504, label: 'Anulado' }
  ];

  constructor(
    private svc: PedidoService, 
    public modal: NgbModal,
    private notify: NotificationService,
    private authSvc: AuthenticationService
  ) {}

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.loading = true;
    this.svc.listar(0, 0, this.filtroEstado).subscribe({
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
    this.listaFiltrada = this.lista.filter(p => {
      const matchEstado = this.filtroEstado === 0 || p.idEstadoPedido === this.filtroEstado;
      const matchQuery = !q || 
        (p.codigoPedido ?? '').toLowerCase().includes(q) || 
        (p.nombreCliente ?? '').toLowerCase().includes(q) ||
        (p.placa ?? '').toLowerCase().includes(q);
      return matchEstado && matchQuery;
    });

    this.page = 1;
    this.actualizarPagina();
  }

  actualizarPagina(): void {
    const start = (this.page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.listaPaginada = this.listaFiltrada.slice(start, end);
  }

  verDetalle(item: IPedido, tpl: TemplateRef<any>): void {
    this.pedidoSel = item;
    this.detalle = [];
    this.svc.obtenerDetalle(item.idPedido).subscribe(r => this.detalle = r.data ?? []);
    this.modal.open(tpl, { size: 'lg', centered: true });
  }

  cambiarEstado(item: IPedido | null, idEstado: number): void {
    if (!item) return;
    const labels: Record<number, string> = { 502: 'iniciar', 503: 'completar' };
    Swal.fire({ 
      title: `¿Desea ${labels[idEstado]} el pedido?`, 
      text: `Pedido #${item.codigoPedido}`,
      icon: 'question',
      showCancelButton: true, 
      confirmButtonText: 'Sí, proceder', 
      cancelButtonText: 'Cancelar' 
    }).then(r => {
      if (r.isConfirmed) {
        this.svc.actualizarEstado(item.idPedido, idEstado, this.authSvc.getIdUsuario()).subscribe({
          next: res => { 
            if (res.success) { 
              this.cargar(); 
              this.notify.success(`Pedido ${idEstado === 503 ? 'completado' : 'iniciado'} con éxito`);
            } 
          }
        });
      }
    });
  }

  eliminar(item: IPedido): void {
    Swal.fire({ 
      title: '¿Desea anular este pedido?', 
      text: `Esta acción es irreversible para el pedido #${item.codigoPedido}`, 
      icon: 'warning',
      showCancelButton: true, 
      confirmButtonText: 'Sí, anular', 
      cancelButtonText: 'No, mantener', 
      confirmButtonColor: '#d33' 
    }).then(r => {
      if (r.isConfirmed) {
        this.svc.eliminar(item.idPedido).subscribe({
          next: res => { 
            this.cargar(); 
            this.notify.success('Operación anulada correctamente');
          }
        });
      }
    });
  }

  exportarCSV(): void {
    const data = this.listaFiltrada.map(p => ({
      Codigo: p.codigoPedido,
      Cliente: p.nombreCliente,
      Placa: p.placa,
      Fecha: p.fechaPedido,
      Total: p.total,
      Estado: p.nombreEstado
    }));

    const options = { 
      fieldSeparator: ',',
      headers: ["Código", "Cliente", "Placa", "Fecha", "Total", "Estado"]
    };
 
    new ngxCsv(data, 'Reporte_Operaciones_' + new Date().getTime(), options);
  }

  badgeClass(estado: string): string {
    const e = (estado || '').toLowerCase();
    if (e.includes('pendiente')) return 'badge bg-soft-warning text-warning';
    if (e.includes('proceso'))   return 'badge bg-soft-info text-primary';
    if (e.includes('completado')) return 'badge bg-soft-success text-success';
    if (e.includes('anulado'))    return 'badge bg-soft-danger text-danger';
    return 'badge bg-secondary-subtle text-secondary';
  }

  get stats() {
    return {
      total: this.listaFiltrada.length,
      monto: this.listaFiltrada.reduce((s, p) => s + (p.total ?? 0), 0)
    };
  }

  esEstadoPendiente(item: IPedido): boolean {
    const e = (item.nombreEstado || '').toLowerCase();
    return e.includes('pendiente');
  }

  esEstadoEnProceso(item: IPedido): boolean {
    const e = (item.nombreEstado || '').toLowerCase();
    return e.includes('proceso');
  }
}
