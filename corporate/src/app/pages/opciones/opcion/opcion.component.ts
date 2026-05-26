import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { OpcionService } from 'src/app/core/services/opcion.service';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import Swal from 'sweetalert2';
import { IOpcion } from 'src/app/core/models/carwash.models';

@Component({ selector: 'app-opcion', templateUrl: './opcion.component.html' })
export class OpcionComponent implements OnInit {
  @Input() item: IOpcion | null = null;
  @Input() padres: IOpcion[] = [];

  form!: FormGroup;
  submitted = false;
  guardando = false;
  cargandoDatos = false;

  iconos = [
    'ri-dashboard-2-line', 'ri-group-line', 'ri-car-line', 'ri-service-line',
    'ri-shopping-cart-2-line', 'ri-calendar-check-line', 'ri-coupon-3-line',
    'ri-user-settings-line', 'ri-shield-user-line', 'ri-bar-chart-box-line',
    'ri-menu-2-line', 'ri-settings-3-line', 'ri-list-check-2', 'ri-tools-line',
    'ri-home-line', 'ri-file-list-3-line', 'ri-money-dollar-circle-line',
    'ri-drop-line', 'ri-star-line', 'ri-gift-line',
  ];

  constructor(
    public activeModal: NgbActiveModal,
    private fb: FormBuilder,
    private svc: OpcionService,
    private authSvc: AuthenticationService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      nombre:      [this.item?.nombre ?? '', Validators.required],
      descripcion: [this.item?.descripcion ?? ''],
      controller:  [this.item?.controller ?? ''],
      icono:       [this.item?.icono ?? 'ri-menu-2-line'],
      orden:       [this.item?.orden ?? 0, Validators.required],
      idPadre:     [this.item?.idPadre ?? 0],
      flagActivo:  [this.item?.flagActivo ?? true],
    });

    if (this.item?.idOpcion) {
      this.cargandoDatos = true;
      this.svc.obtenerPorId(this.item.idOpcion).subscribe({
        next: r => {
          if (r.success && r.data) {
            this.form.patchValue(r.data);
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
    const payload: IOpcion = {
      ...this.form.value,
      idOpcion: this.item?.idOpcion ?? 0,
      idPadre: +this.form.value.idPadre || 0,
      audUsuario: this.authSvc.getIdUsuario()
    };
    const obs = this.item
      ? this.svc.actualizar(this.item.idOpcion, payload)
      : this.svc.registrar(payload);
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
}
