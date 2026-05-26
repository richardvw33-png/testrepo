import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { FlatpickrModule } from 'angularx-flatpickr';
import { FullCalendarModule } from '@fullcalendar/angular';
import { AgendaListaComponent } from './agenda-lista/agenda-lista.component';
import { AgendaComponent } from './agenda/agenda.component';

@NgModule({
  declarations: [AgendaListaComponent, AgendaComponent],
  imports: [
    CommonModule, ReactiveFormsModule, FormsModule, NgbModalModule,
    FlatpickrModule.forRoot(),
    FullCalendarModule,
    RouterModule.forChild([{ path: '', component: AgendaListaComponent }])
  ]
})
export class AgendasModule {}