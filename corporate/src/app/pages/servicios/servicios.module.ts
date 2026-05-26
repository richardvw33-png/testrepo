import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { ServicioListaComponent } from './servicio-lista/servicio-lista.component';
import { ServicioComponent } from './servicio/servicio.component';

@NgModule({
  declarations: [ServicioListaComponent, ServicioComponent],
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    FormsModule, 
    NgbModalModule,
    RouterModule.forChild([{ path: '', component: ServicioListaComponent }])
  ]
})
export class ServiciosModule {}
