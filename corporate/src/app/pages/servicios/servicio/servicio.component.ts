import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ServicioService } from 'src/app/core/services/servicio.service';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import Swal from 'sweetalert2';
import { IServicio } from 'src/app/core/models/carwash.models';

@Component({ selector: 'app-servicio', templateUrl: './servicio.component.html' })
export class ServicioComponent implements OnInit {
  @Input() item: IServicio | null = null;

  form!: FormGroup;
  submitted = false;
  guardando = false;
  cargandoDatos = false;

  constructor(
    public activeModal: NgbActiveModal, 
    private fb: FormBuilder, 
    private svc: ServicioService,
    private authSvc: AuthenticationService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      nombre:      [this.item?.nombre ?? '',      [Validators.required, Validators.minLength(3)]],
      descripcion: [this.item?.descripcion ?? '',  [Validators.required, Validators.maxLength(500)]],
      precioBase:  [this.item?.precioBase ?? null, [Validators.required, Validators.min(1), Validators.max(9999)]],
      duracion:    [this.item?.duracionMinutos ?? 30, [Validators.required, Validators.min(5), Validators.max(480)]],
      flagActivo:  [this.item?.flagActivo ?? true],
    });

    if (this.item?.idServicio) {
      this.cargandoDatos = true;
      this.svc.obtenerPorId(this.item.idServicio).subscribe({
        next: r => {
          if (r.success && r.data) {
            this.form.patchValue({
              ...r.data,
              duracion: r.data.duracionMinutos
            });
          }
          this.cargandoDatos = false;
        },
        error: () => this.cargandoDatos = false
      });
    }
  }

  guardar(): void {
    this.submitted = true;
    if (this.form.invalid) return;
    this.guardando = true;
    const data: IServicio = { 
      ...this.form.value, 
      idServicio: this.item?.idServicio ?? 0,
      idTipoVehiculo: this.item?.idTipoVehiculo ?? 1,
      idTipoServicio: this.item?.idTipoServicio ?? 1,
      duracionMinutos: this.form.value.duracion,
      audUsuario: this.authSvc.getIdUsuario()
    };
    const obs = this.item ? this.svc.actualizar(this.item.idServicio, data) : this.svc.registrar(data);
    obs.subscribe({
      next: r => {
        this.guardando = false;
        if (r.success) { Swal.fire('¡Guardado!', r.message, 'success'); this.activeModal.close(true); }
        else Swal.fire('Error', r.message, 'error');
      },
      error: () => { this.guardando = false; Swal.fire('Error', 'Ocurrió un error inesperado.', 'error'); }
    });
  }

  get f() { return this.form.controls; }

  soloNumeros(event: KeyboardEvent): boolean {
    return /\d/.test(event.key) || ['Backspace','Tab','Delete','ArrowLeft','ArrowRight','.'].includes(event.key);
  }
}
