import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { VehiculoService } from 'src/app/core/services/vehiculo.service';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import Swal from 'sweetalert2';
import { ICliente, IVehiculo } from 'src/app/core/models/carwash.models';

@Component({ selector: 'app-vehiculo', templateUrl: './vehiculo.component.html' })
export class VehiculoComponent implements OnInit {
  @Input() item: IVehiculo | null = null;

  form!: FormGroup;
  submitted = false;
  guardando = false;
  cargandoDatos = true;
  clientes: ICliente[] = [];

  constructor(
    public activeModal: NgbActiveModal,
    private fb: FormBuilder,
    private svc: VehiculoService,
    private clienteSvc: ClienteService,
    private authSvc: AuthenticationService
  ) {}

  ngOnInit(): void {
    this.cargandoDatos = true;
    this.clienteSvc.listar().subscribe({
      next: r => { 
        this.clientes = r.data ?? []; 
        
        if (this.item?.idVehiculo) {
          this.svc.obtenerPorId(this.item.idVehiculo).subscribe({
            next: vRes => {
              if (vRes.success && vRes.data) {
                this.form.patchValue(vRes.data);
              }
              this.cargandoDatos = false;
            },
            error: () => this.cargandoDatos = false
          });
        } else {
          this.cargandoDatos = false;
        }
      },
      error: () => { this.cargandoDatos = false; }
    });
    
    this.form = this.fb.group({
      idCliente: [this.item?.idCliente ?? null, Validators.required],
      placa:     [this.item?.placa ?? '',  [Validators.required, Validators.pattern(/^[A-Za-z0-9\-]{6,8}$/)]],
      marca:     [this.item?.marca ?? '',  [Validators.pattern(/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s\-]*$/)]],
      modelo:    [this.item?.modelo ?? '', [Validators.pattern(/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s\-]*$/)]],
      color:     [this.item?.color ?? '',  [Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]*$/)]],
      anio:      [this.item?.anio ?? null, [Validators.min(1980), Validators.max(new Date().getFullYear() + 1)]],
      flagActivo:[this.item?.flagActivo ?? true],
    });
  }

  soloLetras(event: KeyboardEvent): boolean {
    return /[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/.test(event.key) || ['Backspace','Tab','Delete','ArrowLeft','ArrowRight'].includes(event.key);
  }

  soloDigitos(event: KeyboardEvent): boolean {
    return /\d/.test(event.key) || ['Backspace','Tab','Delete','ArrowLeft','ArrowRight'].includes(event.key);
  }

  soloNumeros(event: KeyboardEvent): boolean {
    return /\d/.test(event.key) || ['Backspace','Tab','Delete','ArrowLeft','ArrowRight'].includes(event.key);
  }

  placaKeydown(event: KeyboardEvent): boolean {
    return /[a-zA-Z0-9\-]/.test(event.key) || ['Backspace','Tab','Delete','ArrowLeft','ArrowRight'].includes(event.key);
  }

  placaInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    input.value = input.value.toUpperCase();
    this.form.get('placa')!.setValue(input.value, { emitEvent: false });
  }

  guardar(): void {
    this.submitted = true;
    if (this.form.invalid) return;
    this.guardando = true;
    const data: IVehiculo = { 
      ...this.form.value, 
      idVehiculo: this.item?.idVehiculo ?? 0,
      placa: this.form.value.placa?.toUpperCase(), 
      audUsuario: this.authSvc.getIdUsuario()
    };
    const obs = this.item ? this.svc.actualizar(this.item.idVehiculo, data) : this.svc.registrar(data);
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
