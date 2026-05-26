import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { VehiculoService } from 'src/app/core/services/vehiculo.service';
import { NotificationService } from 'src/app/core/services/notification.service';
import { VehiculoComponent } from '../vehiculo/vehiculo.component';
import { ngxCsv } from 'ngx-csv/ngx-csv';
import Swal from 'sweetalert2';
import { IVehiculo } from 'src/app/core/models/carwash.models';

@Component({ selector: 'app-vehiculo-lista', templateUrl: './vehiculo-lista.component.html' })
export class VehiculoListaComponent implements OnInit {
  lista: IVehiculo[] = [];
  listaFiltrada: IVehiculo[] = [];
  listaPaginada: IVehiculo[] = [];
  loading = false;
  busqueda = '';

  // Paginación
  page = 1;
  pageSize = 10;

  constructor(
    private svc: VehiculoService, 
    private modal: NgbModal,
    private notify: NotificationService
  ) {}

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.loading = true;
    this.svc.listar().subscribe({
      next: r => { 
        this.lista = r.data ?? []; 
        this.filtrar(); 
        this.loading = false; 
      },
      error: () => this.loading = false
    });
  }

  filtrar(): void {
    const q = this.busqueda.toLowerCase().trim();
    this.listaFiltrada = q
      ? this.lista.filter(v =>
          (v.placa ?? '').toLowerCase().includes(q) ||
          (v.marca ?? '').toLowerCase().includes(q) ||
          (v.modelo ?? '').toLowerCase().includes(q) ||
          (v.nombreCliente ?? '').toLowerCase().includes(q))
      : [...this.lista];
    
    this.page = 1;
    this.actualizarPagina();
  }

  actualizarPagina(): void {
    const start = (this.page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.listaPaginada = this.listaFiltrada.slice(start, end);
  }

  abrirModal(item?: IVehiculo): void {
    const ref = this.modal.open(VehiculoComponent, { size: 'lg', centered: true, backdrop: 'static' });
    if (item) ref.componentInstance.item = item;
    ref.result.then(res => {
      if (res) {
        this.cargar();
        this.notify.success(item ? 'Vehículo actualizado correctamente' : 'Vehículo registrado con éxito');
      }
    }, () => {});
  }

  eliminar(item: IVehiculo): void {
    Swal.fire({
      title: '¿Eliminar vehículo?', text: `${item.placa} – ${item.marca} ${item.modelo}`,
      icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar', confirmButtonColor: '#d33'
    }).then(r => {
      if (r.isConfirmed) {
        this.svc.eliminar(item.idVehiculo).subscribe({
          next: res => { 
            this.cargar(); 
            this.notify.success('Vehículo eliminado correctamente');
          }
        });
      }
    });
  }

  exportarCSV(): void {
    const data = this.listaFiltrada.map(v => ({
      Placa: v.placa,
      Marca: v.marca,
      Modelo: v.modelo,
      Color: v.color,
      Anio: v.anio || '',
      Cliente: v.nombreCliente || ''
    }));

    const options = { 
      fieldSeparator: ',',
      headers: ["Placa", "Marca", "Modelo", "Color", "Año", "Cliente"]
    };
 
    new ngxCsv(data, 'Reporte_Vehiculos_' + new Date().getTime(), options);
  }

  colorCircle(color: string): string {
    const map: Record<string, string> = {
      'blanco': '#fff', 'negro': '#1a1a1a', 'rojo': '#e74c3c', 'azul': '#3498db',
      'gris': '#7f8c8d', 'plata': '#bdc3c7', 'verde': '#27ae60', 'amarillo': '#f1c40f'
    };
    return map[(color ?? '').toLowerCase()] ?? '#6c757d';
  }
}
