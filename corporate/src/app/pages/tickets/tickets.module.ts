import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbPaginationModule, NgbModalModule, NgbNavModule, NgbTooltipModule, NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from '../../shared/shared.module';
import { TicketsRoutingModule } from './tickets-routing.module';

import { TicketListaComponent } from './ticket-lista/ticket-lista.component';
import { TicketFormularioComponent } from './ticket-formulario/ticket-formulario.component';
import { TicketDetalleComponent } from './ticket-detalle/ticket-detalle.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

@NgModule({
  declarations: [
    TicketListaComponent,
    TicketFormularioComponent,
    TicketDetalleComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbPaginationModule,
    NgbModalModule,
    NgbNavModule,
    NgbTooltipModule,
    NgbDropdownModule,
    SharedModule,
    TicketsRoutingModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class TicketsModule { }
