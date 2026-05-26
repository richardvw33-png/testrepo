import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgbModalModule, NgbPaginationModule, NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { OpcionListaComponent } from './opcion-lista/opcion-lista.component';
import { OpcionComponent } from './opcion/opcion.component';

@NgModule({
  declarations: [OpcionListaComponent, OpcionComponent],
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    FormsModule, 
    NgbModalModule,
    NgbPaginationModule,
    RouterModule.forChild([{ path: '', component: OpcionListaComponent }])
  ]
})
export class OpcionesModule {}
