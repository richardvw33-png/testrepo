import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgbModalModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { ClienteListaComponent } from './cliente-lista/cliente-lista.component';
import { ClienteComponent } from './cliente/cliente.component';

@NgModule({
  declarations: [ClienteListaComponent, ClienteComponent],
  imports: [
    CommonModule, ReactiveFormsModule, FormsModule, NgbModalModule,
    NgbPaginationModule,
    RouterModule.forChild([{ path: '', component: ClienteListaComponent }])
  ]
})
export class ClientesModule {}
