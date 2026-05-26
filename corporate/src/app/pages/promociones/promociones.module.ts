import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgbModalModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { FlatpickrModule } from 'angularx-flatpickr';
import { PromocionListaComponent } from './promocion-lista/promocion-lista.component';
import { PromocionComponent } from './promocion/promocion.component';

@NgModule({
  declarations: [PromocionListaComponent, PromocionComponent],
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    FormsModule, 
    NgbModalModule,
    NgbPaginationModule,
    FlatpickrModule.forRoot(),
    RouterModule.forChild([{ path: '', component: PromocionListaComponent }])
  ]
})
export class PromocionesModule {}
