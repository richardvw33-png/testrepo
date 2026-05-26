import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { RolService } from 'src/app/core/services/rol.service';
import { OpcionService } from 'src/app/core/services/opcion.service';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import Swal from 'sweetalert2';
import { IRol, IRolOpcion, IOpcion } from 'src/app/core/models/carwash.models';

@Component({ selector: 'app-rol', templateUrl: './rol.component.html' })
export class RolComponent implements OnInit {
  @Input() item: IRol | null = null;

  form!: FormGroup;
  submitted = false;
  guardando = false;

  todasOpciones: (IRolOpcion | IOpcion)[] = [];
  padresOpciones: (IRolOpcion | IOpcion)[] = [];
  /** Mapa id → boolean para evitar problemas de detección de cambios con Set */
  opcionesChecked: { [id: number]: boolean } = {};
  tabActivo = 1;
  cargandoDatos = true;
  expandedNodeId: number | null = null; // Track open accordion node

  constructor(
    public activeModal: NgbActiveModal,
    private fb: FormBuilder,
    private svc: RolService,
    private opcionSvc: OpcionService,
    private authSvc: AuthenticationService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      nombre:         [this.item?.nombre ?? '', Validators.required],
      descripcion:    [this.item?.descripcion ?? ''],
      idTipoUsuario:  [this.item?.idTipoUsuario ?? 101, Validators.required],
      flagActivo:     [this.item?.flagActivo ?? true]
    });

    if (this.item?.idRol) {
      // 1. Traer datos frescos del Rol
      this.svc.obtenerPorId(this.item.idRol).subscribe({
        next: rolRes => {
          if (rolRes.success && rolRes.data) {
            this.form.patchValue(rolRes.data);
          }
          
          // 2. Traer los RolOpcion (incluye todas las opciones)
          this.svc.listarOpcionesRol(this.item!.idRol).subscribe({
            next: r => {
              this.todasOpciones = r.data ?? [];
              this.padresOpciones = this.todasOpciones.filter(x => !x.idPadre || x.idPadre === 0);
              
              const checked: { [id: number]: boolean } = {};
              this.todasOpciones.forEach(o => {
                if (o.idOpcion) checked[o.idOpcion] = !!o.flagActivo;
              });
              this.opcionesChecked = checked;
              this.cargandoDatos = false;
            },
            error: () => { this.cargandoDatos = false; }
          });
        },
        error: () => { this.cargandoDatos = false; }
      });
    } else {
      // Si es nuevo, traemos la lista maestra de opciones
      this.opcionSvc.listarTodas().subscribe({
        next: r => {
          this.todasOpciones = r.data ?? [];
          this.padresOpciones = this.todasOpciones.filter(x => !x.idPadre || x.idPadre === 0);
          this.opcionesChecked = {};
          this.cargandoDatos = false;
        },
        error: () => { this.cargandoDatos = false; }
      });
    }
  }

  hijosDeOpcion(idPadre: number): (IRolOpcion | IOpcion)[] {
    return this.todasOpciones.filter(x => x.idPadre === idPadre);
  }

  toggleNode(idOpcion: number): void {
    this.expandedNodeId = this.expandedNodeId === idOpcion ? null : idOpcion;
  }

  toggleOpcion(idOpcion: number): void {
    this.opcionesChecked = {
      ...this.opcionesChecked,
      [idOpcion]: !this.opcionesChecked[idOpcion]
    };
  }

  isSeleccionada(idOpcion: number): boolean {
    return !!this.opcionesChecked[idOpcion];
  }

  get opcionesCount(): number {
    return Object.values(this.opcionesChecked).filter(v => v).length;
  }

  togglePadre(padre: IRolOpcion | IOpcion): void {
    const hijos = this.hijosDeOpcion(padre.idOpcion);
    const todosSeleccionados = this.isPadreSeleccionado(padre);

    const updated = { ...this.opcionesChecked };
    if (todosSeleccionados) {
      // Si ya está seleccionado, desmarcar todo
      updated[padre.idOpcion] = false;
      hijos.forEach(h => { updated[h.idOpcion] = false; });
    } else {
      // Si no está totalmente seleccionado, marcar todo
      updated[padre.idOpcion] = true;
      hijos.forEach(h => { updated[h.idOpcion] = true; });
    }
    this.opcionesChecked = updated;
  }

  isPadreSeleccionado(padre: IRolOpcion | IOpcion): boolean {
    const hijos = this.hijosDeOpcion(padre.idOpcion);
    if (hijos.length === 0) return !!this.opcionesChecked[padre.idOpcion];
    // Considerar padre seleccionado solo si TODOS los hijos están seleccionados
    return hijos.every(h => !!this.opcionesChecked[h.idOpcion]);
  }

  private buildOpcionesArray(): number[] {
    return Object.entries(this.opcionesChecked)
      .filter(([, v]) => v)
      .map(([k]) => Number(k));
  }

  guardar(): void {
    this.submitted = true;
    if (this.form.invalid) { this.tabActivo = 1; return; }
    this.guardando = true;
    const audId = this.authSvc.getIdUsuario();
    const data: IRol = { ...this.form.value, idRol: this.item?.idRol ?? 0, audUsuario: audId };
    const obs = this.item ? this.svc.actualizar(this.item.idRol, data) : this.svc.registrar(data);
    obs.subscribe({
      next: r => {
        if (!r.success) { this.guardando = false; Swal.fire('Error', r.message, 'error'); return; }
        const idRol: number = this.item?.idRol ?? Number(r.data?.idRol || r.data);
        const opciones = this.buildOpcionesArray();
        if (!idRol) {
          this.guardando = false;
          Swal.fire('¡Guardado!', r.message, 'success');
          this.activeModal.close(true);
          return;
        }
        this.svc.guardarOpciones(idRol, opciones, audId).subscribe({
          next: res => {
            this.guardando = false;
            if (res.success) {
              Swal.fire('¡Guardado!', 'Rol y permisos actualizados correctamente.', 'success');
            } else {
              Swal.fire('Advertencia', res.message || 'Rol guardado pero los permisos no se actualizaron.', 'warning');
            }
            this.activeModal.close(true);
          },
          error: () => {
            this.guardando = false;
            Swal.fire('Advertencia', 'Rol guardado, pero ocurrió un error al actualizar permisos.', 'warning');
            this.activeModal.close(true);
          }
        });
      },
      error: () => { this.guardando = false; Swal.fire('Error', 'Ocurrió un error inesperado.', 'error'); }
    });
  }

  get f() { return this.form.controls; }
}
