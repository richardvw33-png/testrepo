import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ServicioService } from 'src/app/core/services/servicio.service';
import { NotificationService } from 'src/app/core/services/notification.service';
import { ServicioComponent } from '../servicio/servicio.component';
import Swal from 'sweetalert2';
import { IServicio } from 'src/app/core/models/carwash.models';

@Component({ selector: 'app-servicio-lista', templateUrl: './servicio-lista.component.html' })
export class ServicioListaComponent implements OnInit {
  lista: IServicio[] = [];
  listaFiltrada: IServicio[] = [];
  loading = false;
  busqueda = '';
  soloActivos = false;

  get listaActivos(): number { return this.lista.filter(s => s.flagActivo).length; }

  constructor(
    private svc: ServicioService, 
    private modal: NgbModal,
    private notify: NotificationService
  ) {}

  ngOnInit(): void { this.cargar(); }

  filtrar(): void {
    const q = this.busqueda.toLowerCase().trim();
    this.listaFiltrada = this.lista.filter(s =>
      (!this.soloActivos || s.flagActivo) &&
      (!q || (s.nombre ?? '').toLowerCase().includes(q) || (s.descripcion ?? '').toLowerCase().includes(q))
    );
  }

  cargar(): void {
    this.loading = true;
    this.svc.listar().subscribe({
      next: r => { this.lista = r.data ?? []; this.filtrar(); this.loading = false; },
      error: () => this.loading = false
    });
  }

  abrirModal(item?: IServicio): void {
    const ref = this.modal.open(ServicioComponent, { size: 'md', centered: true, backdrop: 'static' });
    if (item) ref.componentInstance.item = item;
    ref.result.then(res => {
      if (res) {
        this.cargar();
        this.notify.success(item ? 'Servicio actualizado correctamente' : 'Servicio registrado correctamente');
      }
    }, () => {});
  }

  eliminar(item: IServicio): void {
    Swal.fire({ title: '¿Eliminar servicio?', text: item.nombre, icon: 'warning',
      showCancelButton: true, confirmButtonText: 'Sí, eliminar', cancelButtonText: 'Cancelar', confirmButtonColor: '#d33' })
      .then(r => {
        if (r.isConfirmed) {
          this.svc.eliminar(item.idServicio).subscribe({
            next: res => { 
              this.cargar(); 
              this.notify.success('Servicio eliminado correctamente');
            }
          });
        }
      });
  }
}
