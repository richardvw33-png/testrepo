import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ReporteListaComponent } from './reporte-lista/reporte-lista.component';
import { NgApexchartsModule } from 'ng-apexcharts';

@NgModule({
  declarations: [ReporteListaComponent],
  imports: [
    CommonModule, 
    FormsModule,
    NgApexchartsModule,
    RouterModule.forChild([{ path: '', component: ReporteListaComponent }])
  ]
})
export class ReportesModule {}
