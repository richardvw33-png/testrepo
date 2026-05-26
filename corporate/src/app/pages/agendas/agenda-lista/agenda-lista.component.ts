import { Component, OnInit, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AgendaService } from 'src/app/core/services/agenda.service';
import { PedidoService } from 'src/app/core/services/pedido.service';
import { ServicioService } from 'src/app/core/services/servicio.service';
import { AgendaComponent } from '../agenda/agenda.component';
import Swal from 'sweetalert2';
import { CalendarOptions, EventClickArg, EventInput } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import { FullCalendarComponent } from '@fullcalendar/angular';
import { IAgenda, IPedido, IServicio } from 'src/app/core/models/carwash.models';

@Component({ selector: 'app-agenda-lista', templateUrl: './agenda-lista.component.html' })
export class AgendaListaComponent implements OnInit {
  @ViewChild('calendar') calendarComponent!: FullCalendarComponent;

  listaTodas: IAgenda[] = [];
  servicios: IServicio[] = [];
  loading = false;
  events: EventInput[] = [];

  estadosChips = [
    { id: 1, label: 'Pendiente',  class: 'bg-warning' },
    { id: 2, label: 'Confirmada', class: 'bg-primary' },
    { id: 3, label: 'En Proceso',  class: 'bg-info' },
    { id: 4, label: 'Completada', class: 'bg-success' },
    { id: 5, label: 'Cancelada',  class: 'bg-danger' }
  ];

  calendarOptions: CalendarOptions = {
    plugins: [dayGridPlugin, interactionPlugin, timeGridPlugin, listPlugin],
    initialView: 'dayGridMonth',
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek'
    },
    locale: 'es',
    buttonText: { today: 'Hoy', month: 'Mes', week: 'Semana', day: 'Día', list: 'Lista' },
    editable: true,
    selectable: true,
    selectMirror: true,
    dayMaxEvents: true,
    select: this.handleDateSelect.bind(this),
    eventClick: this.handleEventClick.bind(this),
  };

  constructor(
    private svc: AgendaService, 
    private pedidoSvc: PedidoService,
    private servicioSvc: ServicioService,
    private modal: NgbModal
  ) {}

  ngOnInit(): void { 
    this.cargar(); 
    this.servicioSvc.listar().subscribe(r => this.servicios = r.data ?? []);
  }

  countPorEstado(label: string): number {
    return this.listaTodas.filter(a => a.nombreEstadoCita === label).length;
  }

  cargar(): void {
    this.loading = true;
    this.svc.listar().subscribe({
      next: r => {
        // Solo mostrar citas que NO estén en proceso (803) ni completadas
        this.listaTodas = (r.data ?? []).filter(a => a.idEstadoCita !== 803 && a.idEstadoCita !== 804);
        
        this.events = this.listaTodas.map(a => ({
          id: a.idAgenda.toString(),
          title: `${a.placa} - ${a.nombreCliente}`,
          start: a.fechaCita,
          extendedProps: { ...a },
          backgroundColor: this.getColorEstado(a.nombreEstadoCita),
          borderColor: this.getColorEstado(a.nombreEstadoCita)
        }));
        this.calendarOptions.events = this.events;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  handleDateSelect(arg: { startStr: string }): void {
    this.abrirModal({ fechaCita: arg.startStr });
  }

  handleEventClick(arg: EventClickArg): void {
    const item = arg.event.extendedProps as IAgenda;
    
    Swal.fire({
      title: 'Gestión de Cita',
      text: `¿Qué acción desea realizar para ${item.placa}?`,
      icon: 'info',
      showCancelButton: true,
      showDenyButton: item.idEstadoCita === 802 || item.idEstadoCita === 1, // Pendiente o Confirmada
      confirmButtonText: 'Editar Cita',
      denyButtonText: 'Iniciar Servicio',
      cancelButtonText: 'Cerrar',
      confirmButtonColor: '#3498db',
      denyButtonColor: '#1abc9c'
    }).then(r => {
      if (r.isConfirmed) {
        this.abrirModal(item);
      } else if (r.isDenied) {
        this.iniciarServicio(item);
      }
    });
  }

  iniciarServicio(item: IAgenda): void {
    const servicio = this.servicios.find(s => s.idServicio === item.idServicio);
    const precio = servicio?.precioBase || 0;

    Swal.fire({
      title: '¿Confirmar Inicio?',
      text: `Se generará una orden por S/ ${precio.toFixed(2)} para el vehículo ${item.placa}`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, iniciar ahora',
      cancelButtonText: 'Cancelar'
    }).then(r => {
      if (r.isConfirmed) {
        this.loading = true;
        
        const newPedido = {
          idCliente: item.idCliente,
          idVehiculo: item.idVehiculo,
          idTipoPago: 601,
          subtotal: precio, 
          descuento: 0,
          idPromocion: 0,
          observaciones: `Iniciado desde Cita #${item.idAgenda}. ` + (item.notas || ''),
          idEmpleadoAsignado: 1,
          audUsuarioRegistro: 1
        };

        this.pedidoSvc.registrar(newPedido).subscribe({
          next: pRes => {
            if (pRes.success) {
              const idPedido = pRes.data.id || pRes.data;

              const newDetalle: any = {
                idServicio: item.idServicio,
                cantidad: 1,
                precioUnitario: precio,
                observaciones: 'Servicio programado vía Agenda.'
              };

              this.pedidoSvc.registrarDetalle(idPedido, newDetalle).subscribe({
                next: () => {
                  this.svc.actualizarEstado(item.idAgenda, 803, 1).subscribe({
                    next: res => {
                      this.loading = false;
                      if (res.success) {
                        Swal.fire({
                          title: '¡Servicio en Marcha!',
                          text: `Pedido #${idPedido} generado. La cita se ha removido del calendario operativo.`,
                          icon: 'success',
                          showCancelButton: true,
                          confirmButtonText: 'Ver Pedidos',
                          cancelButtonText: 'Cerrar'
                        }).then(nav => {
                          if (nav.isConfirmed) window.location.href = '/pedidos';
                          this.cargar();
                        });
                      }
                    }
                  });
                }
              });
            } else {
              this.loading = false;
              Swal.fire('Error', pRes.message, 'error');
            }
          },
          error: () => this.loading = false
        });
      }
    });
  }

  abrirModal(item?: Partial<IAgenda>): void {
    const ref = this.modal.open(AgendaComponent, { size: 'lg', centered: true, backdrop: 'static' });
    if (item && item.idAgenda) {
      ref.componentInstance.item = item as IAgenda;
    } else if (item && item.fechaCita) {
      ref.componentInstance.prefillDate = item.fechaCita;
    }
    
    ref.result.then(() => this.cargar(), () => {});
  }

  private getColorEstado(estado: string): string {
    const map: Record<string, string> = {
      'Pendiente': '#f1c40f',
      'Confirmada': '#3498db',
      'En Proceso': '#1abc9c',
      'Completada': '#2ecc71',
      'Cancelada': '#e74c3c'
    };
    return map[estado] ?? '#95a5a6';
  }

  badgeClass(estado: string): string {
    const map: Record<string, string> = {
      'Pendiente':  'badge bg-warning-subtle text-warning',
      'Confirmada': 'badge bg-primary-subtle text-primary',
      'En Proceso': 'badge bg-info-subtle text-info',
      'Completada': 'badge bg-success-subtle text-success',
      'Cancelada':  'badge bg-danger-subtle text-danger',
    };
    return map[estado] ?? 'badge bg-secondary-subtle text-secondary';
  }
}
