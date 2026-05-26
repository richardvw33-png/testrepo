import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { UsuarioService } from 'src/app/core/services/usuario.service';
import { RolService } from 'src/app/core/services/rol.service';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import Swal from 'sweetalert2';
import { IRol, IUsuario } from 'src/app/core/models/carwash.models';

@Component({ selector: 'app-usuario', templateUrl: './usuario.component.html' })
export class UsuarioComponent implements OnInit {
  @Input() item: IUsuario | null = null;

  form!: FormGroup;
  submitted = false;
  guardando = false;
  cargandoDatos = true;
  roles: IRol[] = [];
  verPassword = false;

  constructor(
    public activeModal: NgbActiveModal,
    private fb: FormBuilder,
    private svc: UsuarioService,
    private rolSvc: RolService,
    private authSvc: AuthenticationService
  ) {}

  ngOnInit(): void {
    this.cargandoDatos = true;
    
    // 1. Cargar roles primero
    this.rolSvc.listar().subscribe({
      next: r => { 
        this.roles = r.data ?? []; 
        
        // 2. Si estamos editando, traer datos frescos de la BD
        if (this.item?.idUsuario) {
          this.svc.obtenerPorId(this.item.idUsuario).subscribe({
            next: res => {
              if (res.success && res.data) {
                this.form.patchValue({
                  ...res.data,
                  email: res.data.username // Sincronizar email con username de la BD
                });
              }
              this.cargandoDatos = false;
            },
            error: () => { this.cargandoDatos = false; }
          });
        } else {
          this.cargandoDatos = false;
        }
      },
      error: () => { this.cargandoDatos = false; }
    });

    const pwdValidators = this.item
      ? [Validators.minLength(6)]
      : [Validators.required, Validators.minLength(6)];

    this.form = this.fb.group({
      nombre:         [this.item?.nombre ?? '',       [Validators.required]],
      apellido:       [this.item?.apellido ?? '',     [Validators.required]],
      email:          ['', [Validators.required, Validators.email]], 
      idRol:          [this.item?.idRol ?? null,      Validators.required],
      idArea:         [this.item?.idArea ?? 0],
      idTipoUsuario:  [this.item?.idTipoUsuario ?? 101],
      nombreEmpresa:  [{ value: this.item?.nombreEmpresa ?? 'SANTORIN', disabled: true }],
      nroRuc:         [{ value: this.item?.nroRuc ?? '20123456789', disabled: true }],
      password:       ['', pwdValidators],
      flagActivo:     [this.item?.flagActivo ?? true],
      flagCorreoCredencial: [this.item?.flagCorreoCredencial ?? false],
    });
  }

  onRolChange(): void {
    const rol = this.roles.find(r => r.idRol === this.form.value.idRol);
    if (rol) {
      this.form.patchValue({ idTipoUsuario: rol.idTipoUsuario });
    }
  }

  guardar(): void {
    this.submitted = true;
    if (this.form.invalid) return;
    this.guardando = true;
    // getRawValue() asegura que se incluyan nombreEmpresa y nroRuc aunque estén disabled
    const data: IUsuario = { 
      ...this.form.getRawValue(), 
      username: this.form.value.email, 
      audUsuario: this.authSvc.getIdUsuario() 
    };
    if (this.item && !data.password) delete data.password;
    const obs = this.item ? this.svc.actualizar(this.item.idUsuario, data) : this.svc.registrar(data);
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
