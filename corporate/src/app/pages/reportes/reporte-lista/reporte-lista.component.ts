import { Component, OnInit } from '@angular/core';
import { DashboardService } from 'src/app/core/services/dashboard.service';
import { ngxCsv } from 'ngx-csv/ngx-csv';
import { IReporteVenta } from 'src/app/core/models/carwash.models';

@Component({
  selector: 'app-reporte-lista',
  templateUrl: './reporte-lista.component.html'
})
export class ReporteListaComponent implements OnInit {
  ventas: IReporteVenta[] = [];
  loadingVentas = false;

  fechaInicio = '';
  fechaFin = '';
  idEstado = 0;

  estados = [
    { id: 0, label: 'Todos los estados' },
    { id: 11001, label: 'Pendiente' },
    { id: 11002, label: 'En proceso' },
    { id: 11003, label: 'Completado' },
    { id: 11004, label: 'Anulado' },
  ];

  // Chart
  chartOptions: any;

  get totalVentas(): number {
    return this.ventas.reduce((s, v) => s + (Number(v.subtotalDetalle) || 0), 0);
  }

  constructor(private svc: DashboardService) {}

  ngOnInit(): void {
    const hoy = new Date();
    const haceUnMes = new Date();
    haceUnMes.setDate(hoy.getDate() - 30);
    
    this.fechaInicio = haceUnMes.toISOString().substring(0, 10);
    this.fechaFin = hoy.toISOString().substring(0, 10);
    this.cargarVentas();
  }

  cargarVentas(): void {
    if (!this.fechaInicio || !this.fechaFin) return;
    this.loadingVentas = true;
    
    this.svc.obtenerReporteVentas(this.fechaInicio, this.fechaFin, 0, 0, this.idEstado).subscribe({
      next: r => { 
        this.ventas = r.data ?? []; 
        this.loadingVentas = false; 
        this.initChart();
      },
      error: (err) => { 
        console.error('Error cargando reportes:', err);
        this.ventas = []; 
        this.loadingVentas = false; 
      }
    });
  }

  initChart(): void {
    if (this.ventas.length === 0) {
      this.chartOptions = null;
      return;
    }

    const grouped = this.ventas.reduce((acc: Record<string, number>, v) => {
      const date = v.fechaPedido ? v.fechaPedido.substring(0, 10) : 'Sin especificar';
      acc[date] = (acc[date] || 0) + (Number(v.subtotalDetalle) || 0);
      return acc;
    }, {});

    const categories = Object.keys(grouped).sort();
    const data = categories.map(cat => grouped[cat]);

    this.chartOptions = {
      series: [{ name: "Recaudación (S/)", data: data }],
      chart: {
        height: 350,
        type: 'area',
        toolbar: { show: false }
      },
      stroke: { curve: 'smooth', width: 3 },
      colors: ['#405189'],
      fill: {
        type: 'gradient',
        gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.05 }
      },
      xaxis: {
        categories: categories,
        labels: { rotate: -45, style: { fontSize: '10px' } }
      },
      yaxis: {
        title: { text: 'Importe PEN' },
        labels: { formatter: (val: number) => 'S/ ' + val.toFixed(2) }
      },
      grid: { borderColor: '#f1f1f1', strokeDashArray: 3 }
    };
  }

  exportarCSV(): void {
    const data = this.ventas.map(v => ({
      Codigo: v.codigoPedido,
      Fecha: v.fechaPedido,
      Cliente: v.nombreCliente,
      Servicio: v.nombreServicio,
      Estado: v.estadoPedido,
      Monto: v.subtotalDetalle ?? 0
    }));

    const options = { 
      fieldSeparator: ',',
      headers: ["Código", "Fecha", "Cliente", "Servicio", "Estado", "Importe"]
    };
 
    new ngxCsv(data, 'Reporte_Ventas_' + new Date().getTime(), options);
  }

  badgeClass(estado: string): string {
    if (!estado) return 'bg-secondary-subtle text-secondary';
    const est = estado.toLowerCase();
    if (est.includes('pend')) return 'bg-warning-subtle text-warning';
    if (est.includes('proc') || est.includes('ejec')) return 'bg-info-subtle text-info';
    if (est.includes('comp') || est.includes('pag') || est.includes('list')) return 'bg-success-subtle text-success';
    if (est.includes('anul') || est.includes('can')) return 'bg-danger-subtle text-danger';
    return 'bg-secondary-subtle text-secondary';
  }
}
