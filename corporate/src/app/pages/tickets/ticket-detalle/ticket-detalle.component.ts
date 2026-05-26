import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TicketService } from 'src/app/core/services/ticket.service';
import { UsuarioService } from 'src/app/core/services/usuario.service';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import { ITicket, ITicketHistorial, IUsuario } from 'src/app/core/models/carwash.models';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-ticket-detalle',
  templateUrl: './ticket-detalle.component.html'
})
export class TicketDetalleComponent implements OnInit {
  @Input() idTicket!: number;
  @Input() activeTab: number = 1; // 1: Historial, 2: Gestión

  ticket: ITicket | null = null;
  historial: ITicketHistorial[] = [];
  usuarios: IUsuario[] = [];
  
  loading = true;
  procesando = false;

  // Formulario de cambio de estado
  nuevoEstado = 0;
  idAsignado = 0;
  comentario = '';

  constructor(
    public activeModal: NgbActiveModal,
    private svc: TicketService,
    private userSvc: UsuarioService,
    private authSvc: AuthenticationService
  ) {}

  ngOnInit(): void {
    this.cargar();
    this.userSvc.listar().subscribe(r => this.usuarios = r.data ?? []);
  }

  cargar(): void {
    this.loading = true;
    this.svc.obtenerPorId(this.idTicket).subscribe(r => {
      this.ticket = r.data;
      this.nuevoEstado = this.ticket?.idEstadoTicket ?? 0;
      this.idAsignado = this.ticket?.idUsuarioAsignado ?? 0;
      this.loading = false;
    });
    this.svc.obtenerHistorial(this.idTicket).subscribe(r => this.historial = r.data ?? []);
  }

  actualizarEstado(): void {
    if (!this.nuevoEstado) return;
    if (!this.comentario.trim()) {
      Swal.fire('Atención', 'Debe ingresar un comentario para el cambio de estado.', 'warning');
      return;
    }

    this.procesando = true;
    const data = {
      idEstadoTicket: this.nuevoEstado,
      idUsuarioAsignado: this.idAsignado,
      comentario: this.comentario,
      audUsuarioModifica: this.authSvc.getIdUsuario()
    };

    this.svc.actualizarEstado(this.idTicket, data).subscribe({
      next: r => {
        this.procesando = false;
        if (r.success) {
          Swal.fire('Éxito', 'Estado actualizado correctamente', 'success');
          this.comentario = '';
          this.cargar();
        } else {
          Swal.fire('Error', r.message, 'error');
        }
      },
      error: () => { this.procesando = false; }
    });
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

  getPrioridadClass(id: number): string {
    switch (id) {
      case 20201: return 'bg-info-subtle text-info';
      case 20202: return 'bg-warning-subtle text-warning';
      case 20203: return 'bg-danger-subtle text-danger';
      default: return 'bg-secondary-subtle text-secondary';
    }
  }
}
