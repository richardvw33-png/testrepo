import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AgendaService } from 'src/app/core/services/agenda.service';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { VehiculoService } from 'src/app/core/services/vehiculo.service';
import { ServicioService } from 'src/app/core/services/servicio.service';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import Swal from 'sweetalert2';
import { IAgenda, ICliente, IVehiculo, IServicio, ApiResponse } from 'src/app/core/models/carwash.models';

@Component({ selector: 'app-agenda', templateUrl: './agenda.component.html' })
export class AgendaComponent implements OnInit {
  @Input() item: IAgenda | null = null;
  @Input() prefillDate: string | null = null;

  form!: FormGroup;
  submitted = false;
  guardando = false;
  cargandoDatos = true;
  clientes: ICliente[] = [];
  vehiculos: IVehiculo[] = [];
  servicios: IServicio[] = [];

  constructor(
    public activeModal: NgbActiveModal,
    private fb: FormBuilder,
    private svc: AgendaService,
    private clienteSvc: ClienteService,
    private vehiculoSvc: VehiculoService,
    private servicioSvc: ServicioService,
    private authSvc: AuthenticationService
  ) {}

  ngOnInit(): void {
    this.cargandoDatos = true;
    
    // 1. Cargar Maestras
    forkJoin([
      this.clienteSvc.listar().pipe(catchError(() => of({ data: [] } as any))),
      this.servicioSvc.listar().pipe(catchError(() => of({ data: [] } as any))),
    ]).subscribe({
      next: ([clRes, svcRes]) => {
        this.clientes = clRes.data ?? [];
        this.servicios = svcRes.data ?? [];

        // 2. Si estamos editando, traer datos frescos de la Cita
        if (this.item?.idAgenda) {
          this.svc.obtenerPorId(this.item.idAgenda).subscribe({
            next: (aRes: ApiResponse<IAgenda>) => {
              if (aRes.success && aRes.data) {
                // Cargar vehiculos del cliente de la cita
                this.vehiculoSvc.listar(aRes.data.idCliente).subscribe(vRes => {
                  this.vehiculos = vRes.data ?? [];
                  this.form.patchValue({
                    ...aRes.data,
                    fechaCita: aRes.data.fechaCita?.substring(0, 16) // Formato para datetime-local
                  });
                  this.cargandoDatos = false;
                });
              } else {
                this.cargandoDatos = false;
              }
            },
            error: () => this.cargandoDatos = false
          });
        } else {
          this.cargandoDatos = false;
        }
      },
      error: () => { this.cargandoDatos = false; }
    });

    let fechaInicial = this.item?.fechaCita ?? '';
    if (!this.item && this.prefillDate) {
      fechaInicial = this.prefillDate;
    }

    this.form = this.fb.group({
      idCliente:  [this.item?.idCliente ?? null, Validators.required],
      idVehiculo: [this.item?.idVehiculo ?? null, Validators.required],
      idServicio: [this.item?.idServicio ?? null, Validators.required],
      fechaCita:  [fechaInicial, Validators.required],
      notas:      [this.item?.notas ?? ''],
    });
  }

  onClienteChange(): void {
    const id = this.form.value.idCliente;
    this.vehiculos = [];
    this.form.patchValue({ idVehiculo: null });
    if (id) this.vehiculoSvc.listar(id).subscribe(r => this.vehiculos = r.data ?? []);
  }

  badgeClass(estado: string): string {
    const map: Record<string, string> = {
      'Pendiente':  'bg-soft-warning text-warning',
      'Confirmada': 'bg-soft-primary text-primary',
      'En Proceso': 'bg-soft-info text-info',
      'Completada': 'bg-soft-success text-success',
      'Cancelada':  'bg-soft-danger text-danger',
    };
    return map[estado] ?? 'bg-soft-secondary text-secondary';
  }

  get selectedService(): IServicio | null {
    const id = this.form.get('idServicio')?.value;
    return this.servicios.find(s => s.idServicio === id) ?? null;
  }

  guardar(): void {
    this.submitted = true;
    if (this.form.invalid) return;
    this.guardando = true;
    const data: any = { 
      ...this.form.value, 
      idAgenda: this.item?.idAgenda ?? 0,
      audUsuarioRegistro: this.authSvc.getIdUsuario(),
      audUsuarioModifica: this.authSvc.getIdUsuario() 
    };
    const obs = this.item
      ? this.svc.actualizar(this.item.idAgenda, data)
      : this.svc.registrar(data);
    obs.subscribe({
      next: r => {
        this.guardando = false;
        if (r.success) { 
          Swal.fire('¡Guardado!', r.message || 'La cita se actualizó correctamente.', 'success'); 
          this.activeModal.close(true); 
        }
        else Swal.fire('Atención', r.message || 'No se pudo procesar la solicitud.', 'warning');
      },
      error: (err) => { 
        this.guardando = false; 
        const msg = err.error?.message || 'Ocurrió un error inesperado en el servidor.';
        Swal.fire('Error', msg, 'error'); 
      }
    });
  }

  get f() { return this.form.controls; }
}
