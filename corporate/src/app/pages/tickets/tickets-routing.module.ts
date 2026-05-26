import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TicketListaComponent } from './ticket-lista/ticket-lista.component';

const routes: Routes = [
  { path: '', component: TicketListaComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TicketsRoutingModule { }
