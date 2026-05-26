import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgbModalModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { PedidoListaComponent } from './pedido-lista/pedido-lista.component';

@NgModule({
  declarations: [PedidoListaComponent],
  imports: [
    CommonModule, 
    FormsModule, 
    NgbModalModule,
    NgbPaginationModule,
    RouterModule.forChild([{ path: '', component: PedidoListaComponent }])
  ]
})
export class PedidosModule {}
