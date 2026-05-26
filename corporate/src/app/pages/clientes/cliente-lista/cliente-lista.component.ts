import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { NotificationService } from 'src/app/core/services/notification.service';
import { ClienteComponent } from '../cliente/cliente.component';
import Swal from 'sweetalert2';
import { ngxCsv } from 'ngx-csv/ngx-csv';
import { ICliente } from 'src/app/core/models/carwash.models';

@Component({ selector: 'app-cliente-lista', templateUrl: './cliente-lista.component.html' })
export class ClienteListaComponent implements OnInit {
  lista: ICliente[] = [];
  listaFiltrada: ICliente[] = [];
  listaPaginada: ICliente[] = [];
  loading = false;
  busqueda = '';

  // Paginación
  page = 1;
  pageSize = 10;

  constructor(
    private svc: ClienteService, 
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
      ? this.lista.filter(c =>
          `${c.nombre} ${c.apellido}`.toLowerCase().includes(q) ||
          (c.nroDocumento ?? '').toLowerCase().includes(q) ||
          (c.telefono ?? '').includes(q) ||
          (c.email ?? '').toLowerCase().includes(q))
      : [...this.lista];
    
    this.page = 1;
    this.actualizarPagina();
  }

  actualizarPagina(): void {
    const start = (this.page - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.listaPaginada = this.listaFiltrada.slice(start, end);
  }

  abrirModal(item?: ICliente): void {
    const ref = this.modal.open(ClienteComponent, { size: 'lg', centered: true, backdrop: 'static' });
    if (item) ref.componentInstance.item = item;
    ref.result.then(res => {
      if (res) {
        this.cargar();
        this.notify.success(item ? 'Expediente actualizado correctamente' : 'Cliente registrado con éxito');
      }
    }, () => {});
  }

  eliminar(item: ICliente): void {
    Swal.fire({
      title: '¿Eliminar cliente?', text: `${item.nombre} ${item.apellido ?? ''}`,
      icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar', confirmButtonColor: '#d33'
    }).then(r => {
      if (r.isConfirmed) {
        this.svc.eliminar(item.idCliente).subscribe({
          next: res => { this.cargar(); if (res.success) Swal.fire('Eliminado', res.message, 'success'); },
          error: () => Swal.fire('Error', 'No se pudo eliminar.', 'error')
        });
      }
    });
  }

  exportarCSV(): void {
    const data = this.listaFiltrada.map(c => ({
      Nombre: c.nombre,
      Apellido: c.apellido || '',
      Documento: c.nroDocumento || '',
      Telefono: c.telefono || '',
      Email: c.email || '',
      Direccion: c.direccion || '',
      Recurrente: c.flagRecurrente ? 'Sí' : 'No'
    }));

    const options = { 
      fieldSeparator: ',',
      quoteStrings: '"',
      decimalseparator: '.',
      showLabels: true, 
      showTitle: false,
      useBom: true,
      headers: ["Nombre", "Apellido", "Documento", "Teléfono", "Email", "Dirección", "Recurrente"]
    };
 
    new ngxCsv(data, 'Reporte_Clientes_' + new Date().getTime(), options);
  }

  get totalConDocumento(): number { return this.lista.filter(c => c.nroDocumento).length; }
  get totalConEmail(): number { return this.lista.filter(c => c.email).length; }
  get totalRecurrentes(): number { return this.lista.filter(c => c.flagRecurrente).length; }

  tipoDocLabel(id: number): string {
    const m: Record<number, string> = { 1: 'DNI', 2: 'RUC', 3: 'Pasaporte', 4: 'CE' };
    return m[id] ?? 'Doc';
  }
}
