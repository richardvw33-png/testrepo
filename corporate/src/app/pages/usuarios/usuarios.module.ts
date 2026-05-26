import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgbModalModule, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { UsuarioListaComponent } from './usuario-lista/usuario-lista.component';
import { UsuarioComponent } from './usuario/usuario.component';

@NgModule({
  declarations: [UsuarioListaComponent, UsuarioComponent],
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    FormsModule, 
    NgbModalModule,
    NgbPaginationModule,
    RouterModule.forChild([{ path: '', component: UsuarioListaComponent }])
  ]
})
export class UsuariosModule {}
