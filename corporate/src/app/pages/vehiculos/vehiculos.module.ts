import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgbModalModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { VehiculoListaComponent } from './vehiculo-lista/vehiculo-lista.component';
import { VehiculoComponent } from './vehiculo/vehiculo.component';

@NgModule({
  declarations: [VehiculoListaComponent, VehiculoComponent],
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    FormsModule, 
    NgbModalModule,
    NgbPaginationModule,
    RouterModule.forChild([{ path: '', component: VehiculoListaComponent }])
  ]
})
export class VehiculosModule {}
