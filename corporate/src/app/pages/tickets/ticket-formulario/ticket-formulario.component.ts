import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TicketService } from 'src/app/core/services/ticket.service';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { PedidoService } from 'src/app/core/services/pedido.service';
import { UsuarioService } from 'src/app/core/services/usuario.service';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import { ICliente, IPedido, IUsuario } from 'src/app/core/models/carwash.models';
import Swal from 'sweetalert2';

@Component({ selector: 'app-ticket-formulario', templateUrl: './ticket-formulario.component.html' })
export class TicketFormularioComponent implements OnInit {
  form!: FormGroup;
  submitted = false;
  guardando = false;
  
  clientes: ICliente[] = [];
  pedidos: IPedido[] = [];
  usuarios: IUsuario[] = [];

  constructor(
    public activeModal: NgbActiveModal,
    private fb: FormBuilder,
    private svc: TicketService,
    private clienteSvc: ClienteService,
    private pedidoSvc: PedidoService,
    private usuarioSvc: UsuarioService,
    private authSvc: AuthenticationService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      idTipoTicket: [20001, Validators.required],
      idPrioridad: [20202, Validators.required],
      asunto: ['', [Validators.required, Validators.maxLength(150)]],
      descripcion: [''],
      idCliente: [0],
      idPedido: [0],
      idVehiculo: [0],
      idUsuarioAsignado: [0]
    });

    this.clienteSvc.listar().subscribe(r => this.clientes = r.data ?? []);
    this.pedidoSvc.listar().subscribe(r => this.pedidos = r.data ?? []);
    this.usuarioSvc.listar().subscribe(r => this.usuarios = r.data ?? []);
  }

  onPedidoChange(): void {
    const p = this.pedidos.find(x => x.idPedido == this.form.value.idPedido);
    if (p) {
      this.form.patchValue({ idCliente: p.idCliente, idVehiculo: p.idVehiculo });
    }
  }

  guardar(): void {
    this.submitted = true;
    if (this.form.invalid) return;
    this.guardando = true;

    const data = { 
      ...this.form.value, 
      idUsuarioReporta: this.authSvc.getIdUsuario() 
    };

    this.svc.registrar(data).subscribe({
      next: r => {
        this.guardando = false;
        if (r.success) { this.activeModal.close(true); }
        else Swal.fire('Error', r.message, 'error');
      },
      error: () => { this.guardando = false; Swal.fire('Error', 'Ocurrió un error inesperado.', 'error'); }
    });
  }

  get f() { return this.form.controls; }
}
