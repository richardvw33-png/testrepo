import { Component, OnInit } from '@angular/core';
import { DashboardService } from 'src/app/core/services/dashboard.service';
import { IDashboard } from 'src/app/core/models/carwash.models';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  loading = true;
  stats: IDashboard | null = null;
  today = new Date();
  anio = new Date().getFullYear().toString();
  periodo = 1102; // Mensual por defecto según constantes DB

  // Charts
  donutChart: any;
  areaChart: any;

  constructor(private svc: DashboardService) {}

  ngOnInit(): void {
    this.svc.obtenerDashboard(this.anio, this.periodo).subscribe({
      next: r => { 
        // Si el backend envía el JSON como string (por ToJsonAsync), debemos parsearlo
        if (typeof r.data === 'string') {
          this.stats = JSON.parse(r.data);
        } else {
          this.stats = r.data;
        }
        
        this.initCharts();
        this.loading = false; 
      },
      error: () => { this.loading = false; }
    });
  }

  initCharts(): void {
    if (!this.stats) return;

    // 1. Gráfico Donut: Estado de la Operación
    const pEstado = this.stats.pedidosPorEstado ?? [];
    const getCount = (lbl: string) => pEstado.find(x => x.estado === lbl)?.cantidad ?? 0;

    this.donutChart = {
      series: [getCount('Pendiente'), getCount('En proceso'), getCount('Completada')],
      labels: ['Pendientes', 'En Ejecución', 'Completados'],
      chart: { type: 'donut', height: 250 },
      plotOptions: {
        pie: {
          donut: {
            size: '75%',
            labels: {
              show: true,
              name: { show: true, fontSize: '14px', fontWeight: 600 },
              value: { show: true, fontSize: '20px', fontWeight: 700 },
              total: { show: true, label: 'Órdenes', formatter: (w: any) => w.globals.seriesTotals.reduce((a: any, b: any) => a + b, 0) }
            }
          }
        }
      },
      dataLabels: { enabled: false },
      legend: { show: false },
      colors: ['#f7b84b', '#299cdb', '#0ab39c']
    };

    // 2. Gráfico Área: Evolución de Ingresos
    const ventas = this.stats.ventasPorFecha ?? [];
    const categories = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const data = new Array(12).fill(0);
    
    ventas.forEach(v => {
      if (v.mes >= 1 && v.mes <= 12) data[v.mes - 1] = v.total;
    });

    this.areaChart = {
      series: [{ name: 'Ventas (S/)', data: data }],
      chart: { height: 350, type: 'area', toolbar: { show: false } },
      dataLabels: { enabled: false },
      stroke: { curve: 'smooth', width: 3 },
      colors: ['#405189'],
      fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.45, opacityTo: 0.05 } },
      xaxis: { categories: categories },
      yaxis: { title: { text: 'Ingresos Mensuales' } }
    };
  }

  getPercent(label: string): number {
    if (!this.stats) return 0;
    const total = this.stats.totalPedidos ?? 0;
    const val = this.stats.pedidosPorEstado?.find(x => x.estado === label)?.cantidad ?? 0;
    return total > 0 ? Math.round((val / total) * 100) : 0;
  }
}
