import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Subscription } from 'rxjs';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import Swal from 'sweetalert2';
import { ICliente } from 'src/app/core/models/carwash.models';

@Component({ selector: 'app-cliente', templateUrl: './cliente.component.html' })
export class ClienteComponent implements OnInit, OnDestroy {
  @Input() item: ICliente | null = null;

  form!: FormGroup;
  submitted = false;
  guardando = false;
  cargandoDatos = false;
  private sub!: Subscription;

  tiposDoc = [
    { id: 1, label: 'DNI',                patron: /^\d{8}$/,          mask: '########',       hint: '8 dígitos' },
    { id: 2, label: 'RUC',                patron: /^\d{11}$/,         mask: '###########',    hint: '11 dígitos' },
    { id: 3, label: 'Carnet de Extranjería', patron: /^[A-Za-z0-9]{6,12}$/, mask: '',        hint: '6-12 caracteres' },
    { id: 4, label: 'Pasaporte',           patron: /^[A-Za-z0-9]{6,12}$/, mask: '',          hint: '6-12 caracteres' },
  ];

  get tipoActual() { return this.tiposDoc.find(t => t.id === this.form?.get('tipoDocumento')?.value) ?? null; }

  constructor(
    public activeModal: NgbActiveModal, 
    private fb: FormBuilder, 
    private svc: ClienteService,
    private authSvc: AuthenticationService
  ) {}

  get isEmpresa() { return this.form.get('tipoDocumento')?.value === 2; }

  ngOnInit(): void {
    this.form = this.fb.group({
      nombre:        [this.item?.nombre ?? '',  [Validators.required, Validators.maxLength(100)]],
      apellido:      [this.item?.apellido ?? '', [Validators.maxLength(100)]],
      tipoDocumento: [this.item?.tipoDocumento ?? 1, Validators.required],
      nroDocumento:  [this.item?.nroDocumento ?? '', [Validators.required, Validators.maxLength(20)]],
      telefono:      [this.item?.telefono ?? '',  [Validators.maxLength(20)]],
      email:         [this.item?.email ?? '',     [Validators.email, Validators.maxLength(100)]],
      direccion:     [this.item?.direccion ?? ''],
      flagActivo:    [this.item?.flagActivo ?? true],
      flagRecurrente:[this.item?.flagRecurrente ?? false],
    });

    if (this.item?.idCliente) {
      this.cargandoDatos = true;
      this.svc.obtenerPorId(this.item.idCliente).subscribe({
        next: r => {
          if (r.success && r.data) {
            this.form.patchValue(r.data);
            this.actualizarValidaciones(r.data.tipoDocumento);
          }
          this.cargandoDatos = false;
        },
        error: () => this.cargandoDatos = false
      });
    } else {
      this.actualizarValidaciones(1);
    }

    this.sub = this.form.get('tipoDocumento')!.valueChanges.subscribe(tipo => {
      this.actualizarValidaciones(tipo);
    });
  }

  private actualizarValidaciones(tipo: number | null): void {
    const docCtrl = this.form.get('nroDocumento')!;
    const apeCtrl = this.form.get('apellido')!;
    
    docCtrl.clearValidators();
    apeCtrl.clearValidators();

    const config = this.tiposDoc.find(x => x.id === tipo);
    if (config) {
      docCtrl.setValidators([Validators.required, Validators.pattern(config.patron)]);
    } else {
      docCtrl.setValidators([Validators.required]);
    }

    if (tipo === 2) { // RUC
      apeCtrl.setValue('');
      apeCtrl.disable();
    } else {
      apeCtrl.enable();
      apeCtrl.setValidators([Validators.required, Validators.maxLength(100)]);
    }

    docCtrl.updateValueAndValidity();
    apeCtrl.updateValueAndValidity();
  }

  soloDigitos(event: KeyboardEvent): boolean {
    const tipo = this.form.value.tipoDocumento;
    if (tipo === 1 || tipo === 2) return /\d/.test(event.key) || ['Backspace','Tab','Delete','ArrowLeft','ArrowRight'].includes(event.key);
    return true;
  }

  soloNumerosPhone(event: KeyboardEvent): boolean {
    return /\d/.test(event.key) || ['Backspace','Tab','Delete','ArrowLeft','ArrowRight','+'].includes(event.key);
  }

  soloLetras(event: KeyboardEvent): boolean {
    return /[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/.test(event.key) || ['Backspace','Tab','Delete','ArrowLeft','ArrowRight'].includes(event.key);
  }

  ngOnDestroy(): void { this.sub?.unsubscribe(); }

  guardar(): void {
    this.submitted = true;
    if (this.form.invalid) return;
    this.guardando = true;
    const data: ICliente = { 
      ...this.form.value, 
      idCliente: this.item?.idCliente ?? 0,
      audUsuario: this.authSvc.getIdUsuario()
    };
    const obs = this.item ? this.svc.actualizar(this.item.idCliente, data) : this.svc.registrar(data);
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
