import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { PromocionService } from 'src/app/core/services/promocion.service';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import Swal from 'sweetalert2';
import { IPromocion } from 'src/app/core/models/carwash.models';

@Component({ selector: 'app-promocion', templateUrl: './promocion.component.html' })
export class PromocionComponent implements OnInit {
  @Input() item: IPromocion | null = null;

  form!: FormGroup;
  submitted = false;
  guardando = false;
  cargandoDatos = false;

  constructor(
    public activeModal: NgbActiveModal, 
    private fb: FormBuilder, 
    private svc: PromocionService,
    private authSvc: AuthenticationService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      nombre:      [this.item?.nombre ?? '',      [Validators.required, Validators.minLength(3)]],
      descripcion: [this.item?.descripcion ?? '',  [Validators.maxLength(300)]],
      descuento:   [this.item?.valorDescuento ?? null,  [Validators.required, Validators.min(1), Validators.max(100)]],
      fechaInicio: [this.item?.fechaInicio?.substring(0, 10) ?? '', Validators.required],
      fechaFin:    [this.item?.fechaFin?.substring(0, 10) ?? '',    Validators.required],
      flagActivo:  [this.item?.flagActivo ?? true],
    });

    if (this.item?.idPromocion) {
      this.cargandoDatos = true;
      this.svc.obtenerPorId(this.item.idPromocion).subscribe({
        next: r => {
          if (r.success && r.data) {
            this.form.patchValue({
              ...r.data,
              descuento: r.data.valorDescuento,
              fechaInicio: r.data.fechaInicio?.substring(0, 10),
              fechaFin: r.data.fechaFin?.substring(0, 10)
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
    const data: IPromocion = { 
      ...this.form.value, 
      idPromocion: this.item?.idPromocion ?? 0,
      valorDescuento: this.form.value.descuento,
      idTipoDescuento: this.item?.idTipoDescuento ?? 1,
      condiciones: this.item?.condiciones ?? '',
      audUsuario: this.authSvc.getIdUsuario()
    };
    const obs = this.item ? this.svc.actualizar(this.item.idPromocion, data) : this.svc.registrar(data);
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
